// Variables drive requests: a change aborts the old one; data stays while the next loads; skip and refetch.
import assert from 'node:assert/strict';
import { act } from 'react';
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, useQuery } from '@exponentialcms/react';
import { mockSite, show } from '../_mock/site.js';
import { createTestRoot, settle } from '../_mock/dom.js';

let version = 1;
const site = mockSite({
  operations: {
    Node: (r) =>
      new Promise((resolve) => setTimeout(() => resolve({ data: { node: { name: `node ${String(r.variables?.['id'])} v${version}` } } }), 5)),
  },
});
const client = createClient({ url: 'https://demo.example.com', fetch: site.fetch });

const seen: string[] = [];
let refetchNow: () => void = () => undefined;
function NodeName({ id, skip }: { id: number; skip?: boolean }) {
  const { data, loading, refetch } = useQuery<{ node: { name: string } }, { id: number }>(
    'query Node($id: Int!) { node(id: $id) { name } }',
    { id },
    skip === undefined ? {} : { skip },
  );
  refetchNow = refetch;
  seen.push(`${loading ? 'loading' : 'ready'}:${data?.node.name ?? '-'}`);
  return <span>{data?.node.name}</span>;
}
const tree = (id: number, skip?: boolean) => (
  <ExponentialProvider client={client}><NodeName id={id} {...(skip === undefined ? {} : { skip })} /></ExponentialProvider>
);

const root = await createTestRoot();
await root.render(tree(1));
await settle();
assert.equal(root.html(), '<span>node 1 v1</span>');

// an equal variables object does not start a new request (compared by JSON)
await root.render(tree(1));
await settle();
assert.equal(site.requests.length, 1);

// new variables: the previous data stays visible while loading
await root.render(tree(2));
assert.ok(seen.includes('loading:node 1 v1'), 'the old data is kept while loading');
await settle();
assert.equal(root.html(), '<span>node 2 v1</span>');

// skip: no request, last data kept
await root.render(tree(3, true));
await settle();
assert.equal(site.requests.length, 2);
assert.equal(root.html(), '<span>node 2 v1</span>');

// refetch: the same variables again (the content changed on the server)
await root.render(tree(2));
await settle();
version = 2;
await root.render(tree(2));
await act(async () => refetchNow());
await settle();
show(seen.join(' | '));
assert.equal(root.html(), '<span>node 2 v2</span>');
await root.unmount();
