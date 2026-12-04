// A provider at the root, a component with useQuery: loading first, then the data.
import assert from 'node:assert/strict';
import { createClient, gql } from '@exponentialcms/client';
import { ExponentialProvider, useQuery } from '@exponentialcms/react';
import { demo, mockSite, show } from '../_mock/site.js';
import { createTestRoot, settle } from '../_mock/dom.js';

const site = mockSite({
  operations: { Home: () => ({ data: { node: { name: demo.home.name, children: { nodes: demo.children } } }, cacheTags: demo.cacheTags }) },
});
const client = createClient({ url: 'https://demo.example.com', siteaccess: 'site', fetch: site.fetch });

const Home = gql<{ node: { name: string; children: { nodes: { name: string; url: string | null }[] } } | null }>`
  query Home { node(urlAlias: "/") { name children(limit: 3) { nodes { name url } } } }
`;

const renders: string[] = [];
function HomePage() {
  const { data, loading } = useQuery(Home);
  renders.push(loading ? 'loading' : 'data');
  if (loading && !data) return <p>Loading</p>;
  return (
    <main>
      <h1>{data?.node?.name}</h1>
      <ul>{data?.node?.children.nodes.map((n) => <li key={n.name}><a href={n.url ?? '#'}>{n.name}</a></li>)}</ul>
    </main>
  );
}

const root = await createTestRoot();
await root.render(<ExponentialProvider client={client}><HomePage /></ExponentialProvider>);
await settle();
// the first render had no data yet; the answer came in an effect
assert.equal(renders[0], 'loading');
assert.equal(renders.at(-1), 'data');
show(root.html());
assert.match(root.html(), /<h1>Fit &amp; Healthy<\/h1>/);
assert.equal((root.html().match(/<li>/g) ?? []).length, 3);
assert.equal(site.requests.length, 1);
await root.unmount();
