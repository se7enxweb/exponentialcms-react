# Errors and retries

**What this is.** Which errors reach your components, how `useQuery` reports them, what is retried before they reach
you, and what the components do with bad data. **When to use it.** Writing error states and error boundaries.

Quick example:

```tsx
import { ExponentialGraphQLError, ExponentialRateLimitError } from '@exponentialcms/client';
import { useQuery } from '@exponentialcms/react';

export function Menu() {
  const { data, error, refetch } = useQuery<{ children: { nodes: { name: string }[] } }>('{ children(parentId: 2) { nodes { name } } }');
  if (error instanceof ExponentialRateLimitError) return <p>Busy, try again in {Math.ceil((error.retryAfterMs ?? 30_000) / 1000)} s</p>;
  if (error instanceof ExponentialGraphQLError) return <p>The menu could not be read ({error.codes.join(', ')}).</p>;
  if (error) return <button onClick={refetch}>Retry</button>;
  return <ul>{data?.children.nodes.map((n) => <li key={n.name}>{n.name}</li>)}</ul>;
}
```

## Where errors come from

| Source | Error | Reaches |
|---|---|---|
| the query (server refused it, a field failed) | `ExponentialGraphQLError` with `codes` | `useQuery().error` |
| HTTP (502 after retries, 404 `DISABLED`) | `ExponentialHttpError` / `ExponentialGraphQLError` | `useQuery().error` |
| rate limit (429 with a long `Retry-After`) | `ExponentialRateLimitError` | `useQuery().error` |
| the request shield's browser check | `ExponentialShieldChallengeError` | `useQuery().error` |
| network, timeout (after retries) | `ExponentialNetworkError`, `ExponentialTimeoutError` | `useQuery().error` |
| your abort (unmount, new variables) | `ExponentialAbortError` | **nobody**: aborted requests never update state |
| no provider | `Error('useExponentialClient needs an <ExponentialProvider ...')` | thrown during render: an error boundary |
| `BigInt` in variables | `TypeError` from `JSON.stringify` | thrown during render |
| bad rich text XML | none: the parser returns what it can (see `@exponentialcms/richtext`) | |
| an unsafe image or link address | none: left out | |

## Retries

The client retries **queries** before the error reaches the hook: up to 3 attempts on network errors, timeouts, 502,
503, 504 and short rate limits, with backoff. Change it on the client (`retry: { attempts: 5 }`, or `retry: false`).
`useQuery` itself does not retry; `refetch()` is your manual retry.

## Server codes worth handling in UI

| Code | Show |
|---|---|
| `FORBIDDEN` | a sign-in prompt, or "not allowed" |
| `NOT_FOUND` (mutations) | "it was removed" |
| `VALIDATION`, `PARSE` | nothing to the visitor; log it, it is a deploy problem (types out of date) |
| `RATE_LIMITED` | "busy", with the wait |
| `PERSISTED_QUERY_REQUIRED` | log it: the site accepts only persisted queries for anonymous visitors |
| `DISABLED` | log it: the API is off in this siteaccess |

A query for content the user may not read is **not** an error: the field is `null`. Render "not found" for `null`.

## Error boundaries

`useQuery` keeps errors in state. To send them to the nearest error boundary, throw during render:

```tsx
import { useQuery } from '@exponentialcms/react';

export function Strict() {
  const { data, error } = useQuery<{ siteaccess: { name: string } }>('{ siteaccess { name } }');
  if (error) throw error;
  return <p>{data?.siteaccess.name}</p>;
}
```

## Logging

Log `error.kind`, `error.status`, `error.requestId` and `codes`; the site's administrators find the request by
`requestId`. Do not log variables of signed-in requests wholesale.
