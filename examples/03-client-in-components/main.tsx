// The client of the provider for what hooks do not cover (a mutation on a click); a missing provider is an error.
import assert from 'node:assert/strict';
import { act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { apiKey, createClient } from '@exponentialcms/client';
import { ExponentialProvider, useExponentialClient } from '@exponentialcms/react';
import { mockSite, show } from '../_mock/site.js';
import { createTestRoot, settle } from '../_mock/dom.js';

const site = mockSite({ operations: { Publish: (r) => ({ data: { publishDraft: { status: 'PUBLISHED', contentId: r.variables?.['id'] } } }) } });
const editor = createClient({ url: 'https://edit.example.com', auth: apiKey('expk_1_editor'), fetch: site.fetch });

const results: string[] = [];
function PublishButton({ id, version }: { id: number; version: number }) {
  const client = useExponentialClient();
  const publish = async () => {
    const data = await client.request<{ publishDraft: { status: string } }>(
      'mutation Publish($id: Int!, $version: Int!) { publishDraft(id: $id, version: $version) { status contentId } }',
      { id, version },
    );
    results.push(data.publishDraft.status);
  };
  return <button onClick={() => void publish()}>Publish</button>;
}

const root = await createTestRoot();
await root.render(<ExponentialProvider client={editor}><PublishButton id={59338} version={2} /></ExponentialProvider>);
await act(async () => root.container.querySelector('button')?.click());
await settle();
show(results);
assert.deepEqual(results, ['PUBLISHED']);
assert.equal(site.requests[0]?.method, 'POST');
await root.unmount();

// without a provider the hook throws a clear error
function Orphan() {
  useExponentialClient();
  return null;
}
assert.throws(() => renderToStaticMarkup(<Orphan />), /ExponentialProvider/);

// a nested provider gives one part of the tree another client
const german = editor.with({ siteaccess: 'ger' });
function Which() {
  return <i>{useExponentialClient() === german ? 'ger' : 'site'}</i>;
}
assert.equal(
  renderToStaticMarkup(<ExponentialProvider client={editor}><Which /><ExponentialProvider client={german}><Which /></ExponentialProvider></ExponentialProvider>),
  '<i>site</i><i>ger</i>',
);
