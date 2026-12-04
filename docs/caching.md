# Caching

**What this is.** What `@exponentialcms/react` caches (nothing between components), what the result tells you for
caching elsewhere, and the patterns for browsers and servers. **When to use it.** Avoiding repeated requests, or
caching server-rendered pages correctly.

Quick example, the result's cache tags in a component:

```tsx
import { useQuery } from '@exponentialcms/react';

export function Debug() {
  const { result } = useQuery('{ node(urlAlias: "about") { name } }');
  return <code>{result?.cacheTags.join(' ')}</code>; // ez-all c58 ct1 s1 l60 pl2 p2 p60
}
```

## In the browser

`useQuery` keeps the last answer **per hook instance** while it is mounted. There is no shared cache:

| Situation | Requests |
|---|---|
| one component re-renders with the same variables | none |
| two components with the same query | two |
| unmount and mount again | one more |

To share and cache across components, either fetch once higher up and pass data down, or wrap `client.execute` in a
caching library (TanStack Query, SWR); see [hooks.md](hooks.md#cache-and-sharing). Browsers do not cache the API's
answers themselves: ad-hoc answers are `private, no-store`.

## On the server

Server-rendered pages are where caching pays off. The pattern, independent of React:

1. Each query returns `cacheTags` (`ClientResult.cacheTags`).
2. Tag the page or data cache entry with them (`cdnCacheTagHeaders` or `applyCacheTags` of the client for a CDN; Next's
   data cache for Next.js).
3. A webhook route purges by the event's tags (`createWebhookReceiver` of the client).

Pages that render drafts or depend on who is signed in are **private**: `Cache-Control: private, no-store`, no tags.

## Persisted queries

Persisted queries are answered from the server's response cache in about a millisecond. `useQuery` sends query text;
for a persisted query, call `client.persisted(id, variables)` in an effect or a caching library.

## Cache tags in the browser

`result.cacheTags`, `schemaHash` and `requestId` are read from response headers. A browser on another origin can read
them only when the site lists them in CORS `ExposedHeaders[]`; otherwise `cacheTags` is `[]`.
