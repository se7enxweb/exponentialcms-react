# useQuery in depth

**What this is.** Exactly how `useQuery` behaves: when it requests, what it keeps, how it aborts, how it compares
variables, and the traps. **When to use it.** A component reloads too often or not at all, flashes, or behaves
differently in development.

Quick example:

```tsx
import { useQuery } from '@exponentialcms/react';

export function Count({ parent }: { parent: number }) {
  const { data, loading, error, refetch } = useQuery<{ children: { totalCount: number } }, { parent: number }>(
    'query ($parent: Int!) { children(parentId: $parent) { totalCount } }',
    { parent },
  );
  if (error) return <button onClick={refetch}>Retry</button>;
  return <span aria-busy={loading}>{data?.children.totalCount ?? '...'}</span>;
}
```

## The life of a query

| Moment | `loading` | `data` / `result` | `error` | Network |
|---|---|---|---|---|
| first render | `true` (`false` with `skip`) | `undefined` | `undefined` | nothing yet |
| effect runs | `true` | unchanged | cleared | request starts with an `AbortSignal` |
| answer arrives | `false` | the new answer | `undefined` | |
| request fails | `false` | **unchanged** (the previous answer) | the error | |
| variables change | `true` | **unchanged** until the new answer | cleared | previous request aborted, new one starts |
| `skip` becomes `true` | `false` | unchanged | unchanged | running request aborted |
| `refetch()` | `true` | unchanged | cleared | same query again |
| unmount | | | | running request aborted |

An aborted request never updates the state, so a slow old answer cannot overwrite a newer one.

## What restarts the query

The effect depends on: the client, the document, the variables' JSON, `skip`, `devtoolsLabel`, and the refetch
counter.

| Change | Restarts? |
|---|---|
| a new variables object with the same JSON | no |
| the same values in another key order (`{a, b}` vs `{b, a}`) | **yes**: the JSON differs |
| a new client object (created during render) | **yes, every render**: create the client outside components |
| the same query text built again (a template literal) | no: strings compare by value |
| `skip` true to false | yes |
| `devtoolsLabel` changes | yes |

Variables pass through `JSON.stringify` and `JSON.parse` before they are sent:

| Value in variables | What the server gets |
|---|---|
| `undefined` property | left out |
| `Date` | its ISO string |
| `Map`, `Set`, class instances | `{}` |
| `File`, `Blob` | `{}`: **no uploads through `useQuery`**; use the client directly |
| `BigInt` | throws during render |

## Labels for the devtools

`useQuery(document, variables, { devtoolsLabel: 'ArticleList' })` passes `meta: { component: 'ArticleList' }` with
the client request. The server never sees it; client middleware does, and `@exponentialcms/devtools` uses it to show
each component's requests (cache tags, schema hash, request id). It has an effect only with a client version that
hands `meta` to middleware; an older client ignores it.

## Server rendering

Effects do not run on the server. During `renderToString` or a React Server Component render, `useQuery` returns
its first state (`loading: true`) and sends nothing. Fetch on the server with the client and pass data as props; see
[rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md). Hydration then starts the query again in the browser unless
you pass server data in and `skip` the hook.

## Strict Mode and development

React 18 and 19 Strict Mode mount components twice in development. The first effect's request is aborted and a second
one runs: you see two requests in the network panel, one cancelled. Production mounts once.

## Errors

`useQuery` never throws during render. `error` holds:

- an `ExponentialError` subclass from the client (`ExponentialGraphQLError` with `codes`, `ExponentialHttpError`,
  `ExponentialRateLimitError` ...), after the client's own retries;
- a plain `Error` for anything else (wrapped with `new Error(String(value))` when something not an `Error` was thrown).

A GraphQL answer with errors is a failure (the client throws unless `allowPartial`); `useQuery` does not pass
`allowPartial`, so partial data is not shown. If you need partial data, call `client.execute(..., { allowPartial: true })`
yourself.

To use an error boundary instead, rethrow during render: `if (error) throw error;`.

## Mutations

`useQuery` is for reading. A mutation document would run (the client sends it as a mutation), but every render with
new variables would send it again. Take the client with `useExponentialClient()` and call it from an event handler.

## Cache and sharing

There is no cache between components: two components with the same query send two requests. Lift the query up and
pass data down, or put a cache of your own (TanStack Query, SWR) around `client.execute` and use that instead of
`useQuery`:

```tsx
import { useExponentialClient } from '@exponentialcms/react';

// with TanStack Query (not a dependency of this package)
declare function useTanStackQuery<T>(options: { queryKey: unknown[]; queryFn: (ctx: { signal: AbortSignal }) => Promise<T> }): { data: T | undefined };

export function useCachedNode(id: number) {
  const client = useExponentialClient();
  return useTanStackQuery({
    queryKey: ['node', id],
    queryFn: ({ signal }) => client.request<{ node: { name: string } | null }>('query ($id: Int!) { node(id: $id) { name } }', { id }, { signal }),
  });
}
```

## Limits

- One query per hook; no polling (call `refetch` from an interval), no subscriptions (use `client.subscribe` in an
  effect of your own).
- No suspense mode.
- `data` keeps the last answer forever while mounted; reset it by changing the component's `key`.
