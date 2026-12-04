// Errors land in the hook's state, never thrown during render; show them by kind and quote the request id.
import assert from 'node:assert/strict';
import { createClient, ExponentialError, ExponentialGraphQLError } from '@exponentialcms/client';
import { ExponentialProvider, useQuery } from '@exponentialcms/react';
import { mockSite, show } from '../_mock/site.js';
import { createTestRoot, settle } from '../_mock/dom.js';

const site = mockSite({
  operations: {
    Broken: () => ({ errors: [{ message: 'Cannot query field "nope".', extensions: { code: 'VALIDATION' } }] }),
    Down: () => ({ status: 503, text: 'Service Unavailable' }),
  },
});
const client = createClient({ url: 'https://demo.example.com', fetch: site.fetch, retry: false });

function describe(error: Error): string {
  if (error instanceof ExponentialGraphQLError) return `query refused: ${error.codes.join(',')}`;
  if (error instanceof ExponentialError) return `${error.kind} ${error.status ?? ''}`.trim();
  return error.message;
}

function Panel({ operation }: { operation: string }) {
  const { error, loading } = useQuery(`query ${operation} { x }`);
  if (loading) return <p>Loading</p>;
  return <p role="alert">{error ? describe(error) : 'ok'}</p>;
}

const root = await createTestRoot();
await root.render(<ExponentialProvider client={client}><Panel operation="Broken" /><Panel operation="Down" /></ExponentialProvider>);
await settle();
show(root.html());
assert.equal(root.html(), '<p role="alert">query refused: VALIDATION</p><p role="alert">http 503</p>');
await root.unmount();
