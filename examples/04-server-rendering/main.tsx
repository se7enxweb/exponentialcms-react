// Server rendering: fetch with the client before rendering, pass data as props, render to a string; useQuery waits for the browser.
import assert from 'node:assert/strict';
import { renderToString } from 'react-dom/server';
import { cdnCacheTagHeaders, createClient, gql } from '@exponentialcms/client';
import { ExponentialProvider, ExpImage, RichText, useQuery, type ImageValue } from '@exponentialcms/react';
import { mockSite, show } from '../_mock/site.js';

const site = mockSite({
  operations: {
    Article: () => ({
      data: {
        node: {
          name: 'Ten minutes of mobility',
          image: { alt: 'Stretching', variations: [{ alias: 'medium', url: '/img/m.jpg', width: 600, height: 400 }] },
          body: { xml: '<section><paragraph>Start <strong>slowly</strong>.</paragraph></section>' },
        },
      },
      cacheTags: ['ez-all', 'c312', 'l868', 'pl556'],
    }),
  },
});
const client = createClient({ url: 'https://cms.example.com', fetch: site.fetch });

interface ArticleData { node: { name: string; image: ImageValue | null; body: { xml: string } } | null }
const ArticleQuery = gql<ArticleData, { alias: string }>`
  query Article($alias: String) { node(urlAlias: $alias) { name ... on ng_article {
    image { alt variations(aliases: ["medium"]) { alias url width height } } body { xml } } } }
`;

// the page component gets its data as props: nothing to wait for during render
function ArticlePage({ node }: { node: NonNullable<ArticleData['node']> }) {
  return (
    <article>
      <h1>{node.name}</h1>
      <ExpImage image={node.image} alias="medium" loading="eager" />
      <RichText xml={node.body.xml} headingOffset={1} />
    </article>
  );
}

// a request handler of any server framework
async function handle(alias: string): Promise<Response> {
  const result = await client.execute(ArticleQuery, { alias });
  if (!result.data.node) return new Response('Not found', { status: 404 });
  const html = renderToString(<ArticlePage node={result.data.node} />);
  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, s-maxage=300',
    ...cdnCacheTagHeaders(result.cacheTags, 'cloudflare'),
  });
  return new Response(`<!doctype html>${html}`, { headers });
}

const response = await handle('fitness/ten-minutes-of-mobility');
const body = await response.text();
show(body);
assert.match(body, /<h1>Ten minutes of mobility<\/h1>/);
assert.match(body, /<img src="\/img\/m.jpg" width="600" height="400" alt="Stretching" loading="eager"/);
assert.match(body, /<p>Start <strong>slowly<\/strong>.<\/p>/);
assert.equal(response.headers.get('Cache-Tag'), 'ez-all,c312,l868,pl556');

// useQuery during server rendering: effects do not run, so it renders its loading state and sends no request
function ClientOnly() {
  const { loading } = useQuery('{ siteaccess { name } }');
  return <p>{loading ? 'loading' : 'ready'}</p>;
}
const before = site.requests.length;
assert.equal(renderToString(<ExponentialProvider client={client}><ClientOnly /></ExponentialProvider>), '<p>loading</p>');
assert.equal(site.requests.length, before);
