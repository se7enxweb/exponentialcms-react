// The result in useQuery carries the cache tags, schema hash and request id of the answer.
import assert from 'node:assert/strict';
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, useQuery } from '@exponentialcms/react';
import { mockSite, show } from '../_mock/site.js';
import { createTestRoot, settle } from '../_mock/dom.js';

const site = mockSite({ schemaHash: '19deb36636de', operations: { About: () => ({ data: { node: { name: 'About us' } }, cacheTags: ['ez-all', 'c58', 'l60'] }) } });
const client = createClient({ url: 'https://demo.example.com', fetch: site.fetch });

const seen: { tags: string[]; schema: string | undefined; id: string | undefined }[] = [];
function About() {
  const { data, result } = useQuery<{ node: { name: string } }>('query About { node(urlAlias: "about") { name } }');
  if (result) seen.push({ tags: result.cacheTags, schema: result.schemaHash, id: result.requestId });
  return <h1>{data?.node.name}</h1>;
}

const root = await createTestRoot();
await root.render(<ExponentialProvider client={client}><About /></ExponentialProvider>);
await settle();
show(seen.at(-1));
assert.deepEqual(seen.at(-1)?.tags, ['ez-all', 'c58', 'l60']);
assert.equal(seen.at(-1)?.schema, '19deb36636de');
assert.match(seen.at(-1)?.id ?? '', /^[0-9a-f]{16}$/);
await root.unmount();
