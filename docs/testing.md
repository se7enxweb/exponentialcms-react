# Testing with the mock

**What this is.** How to test components that use `@exponentialcms/react` without a site: a mock `fetch` for the
client, rendering with `react-dom/server` or a DOM, and waiting for `useQuery`. **When to use it.** Unit and
component tests, CI.

Quick example, a pure component needs no mock at all:

```tsx
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { RichText } from '@exponentialcms/react';

assert.equal(renderToStaticMarkup(<RichText xml="<section><paragraph>Hi</paragraph></section>" />), '<p>Hi</p>');
```

## What needs what

| Under test | Needs |
|---|---|
| `RichText`, `ExpImage`, `safeImageUrl` | nothing: render to a string and compare |
| components with `useQuery` | a client with a mock `fetch`, a provider, and a DOM (effects run only in a client root) |
| `useExponentialClient` without a provider | render to a string and expect the error |

## A client with a mock fetch

The client calls the `fetch` you give it. The examples of this repository use a mock site
([`examples/_mock/site.ts`](../examples/_mock/site.ts)) that answers by operation name with the headers of a real
answer; copy it into your tests. `@exponentialcms/mock`, a full in-memory server with a real schema, is the
heavier alternative.

```tsx
import { createClient } from '@exponentialcms/client';
import { mockSite } from '../examples/_mock/site.js';

const site = mockSite({ operations: { Title: () => ({ data: { node: { name: 'About us' } }, cacheTags: ['c58'] }) } });
export const testClient = createClient({ url: 'https://test.invalid', fetch: site.fetch, retry: false });
```

`retry: false` makes failures immediate in tests.

## Running effects: a DOM

`useQuery` requests in an effect, and effects run only under a client root (`react-dom/client`). In Node, register a
DOM (happy-dom or jsdom) and render inside `act`:

```tsx
import { act, type ReactNode } from 'react';

export async function renderInDom(node: ReactNode): Promise<HTMLElement> {
  const { GlobalRegistrator } = await import('@happy-dom/global-registrator');
  if (!GlobalRegistrator.isRegistered) GlobalRegistrator.register();
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const { createRoot } = await import('react-dom/client');
  const container = document.createElement('div');
  await act(async () => createRoot(container).render(node));
  await act(async () => { await new Promise((r) => setTimeout(r, 10)); }); // let the mock answer land
  return container;
}
```

Notes:

- `act(async ...)` waits for the effect and for promises that settle quickly; a mock answer usually lands within the
  same `act`, so the "loading" render may never be visible in the final HTML. Record renders if you assert on it.
- The container is not attached to `document`: query it (`container.querySelector`), not `document`.
- Testing Library (`@testing-library/react`) works the same way with its own `render` and `findBy*`.

## Simulating failures

| Case | Mock answer |
|---|---|
| a refused query | `{ errors: [{ message: 'x', extensions: { code: 'FORBIDDEN' } }] }` |
| the site is down | `{ status: 503, text: 'Service Unavailable' }` (with `retry: false`) |
| a slow answer | a handler returning a promise; assert `loading` |
| content not readable | `{ data: { node: null } }` |

## Snapshot-free assertions

Prefer exact HTML for `RichText` and `ExpImage` (`renderToStaticMarkup`): the output is deterministic. For components
with state, assert on text and roles.

## Contract tests

The mock does not know your site's schema. Keep one test that runs your real queries against a test site (never
production) so a renamed field fails in CI, not in production.
