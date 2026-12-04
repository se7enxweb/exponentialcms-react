# Troubleshooting

**What this is.** Symptoms, causes and fixes for `@exponentialcms/react`. **When to use it.** Something renders
wrong, loads forever or loads too often.

Quick example, see what a hook knows:

```tsx
import { useQuery } from '@exponentialcms/react';

export function Inspect() {
  const state = useQuery('{ siteaccess { name } currentUser { name signedInBy } }');
  return <pre>{JSON.stringify({ loading: state.loading, data: state.data, error: state.error?.message, requestId: state.result?.requestId }, null, 2)}</pre>;
}
```

| Symptom | Cause | Fix |
|---|---|---|
| `useExponentialClient needs an <ExponentialProvider client={...}> above it` | no provider above the component (or two copies of the package) | add the provider; check `npm ls @exponentialcms/react` shows one copy |
| `loading` forever on a server-rendered page | effects do not run on the server | fetch on the server with the client; see [rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md) |
| a request on every render | the client or the variables change identity or key order each render | create the client outside components or with `useMemo`; build variables in a fixed order |
| two requests in development, one cancelled | React Strict Mode mounts twice | expected; production mounts once |
| old data shows while new variables load | by design: `data` stays until the new answer | show a spinner with `loading`, or change the component's `key` to reset |
| `error` is an `ExponentialGraphQLError` with `VALIDATION` | the query names a field the schema does not have (naming style, a renamed attribute) | regenerate types (`@exponentialcms/codegen`); compare `result.schemaHash` |
| `data.node` is `null` | not readable by this user, wrong alias, other siteaccess | check `siteaccess` and the alias (no leading `/`), and the anonymous role |
| `result.cacheTags` is empty in the browser | CORS does not expose the header | `ExposedHeaders[]` on the site |
| a CORS error | your origin is not allowed | `AllowedOrigins[]` in the siteaccess's `rest.ini` |
| a link in rich text renders as plain text | the address is unsafe, or `resolveLink` returned `null` | check the stored link; return a string or `undefined` |
| links to content point nowhere | `url_id`, `node_id` and `object_id` links need `links` or `resolveLink` | ask for `links { urlId nodeId objectId href anchor }` next to `xml` and pass it, or map ids to addresses |
| embeds missing | no `embed` component (the default renders nothing) | pass `embed` |
| `ExpImage` renders nothing | alias not in `variations(aliases: [...])`, or an unsafe URL | ask for the alias in the query |
| headings start at `<h1>` inside an article | `headingOffset` not set | `headingOffset={1}` |
| hydration mismatch with `useQuery` | the server rendered loading, the client has cached data or vice versa | render the same first state on both sides; pass server data and `skip` |
| `Invalid hook call` | two copies of React | dedupe React; `react` is a peer of this package |
