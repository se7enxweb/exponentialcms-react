# Examples

**What this is.** Runnable programs covering every export of `@exponentialcms/react`, against the mock site in
[`_mock/site.ts`](_mock/site.ts); components with hooks render on happy-dom ([`_mock/dom.ts`](_mock/dom.ts)). Each
asserts its output and runs in CI. **When to use it.** Copy the one closest to your need.

Quick example:

```bash
npm ci && npm run build && npm run examples
```

| # | Example | Shows |
|---|---|---|
| 01 | [provider-and-query](01-provider-and-query/) | `ExponentialProvider`, `useQuery` |
| 02 | [variables-refetch-skip](02-variables-refetch-skip/) | variables, `skip`, `refetch`, data kept while loading |
| 03 | [client-in-components](03-client-in-components/) | `useExponentialClient`, a mutation on click, nested providers, the missing-provider error |
| 04 | [server-rendering](04-server-rendering/) | server rendering with the client, CDN tags, `useQuery` on the server |
| 05 | [richtext](05-richtext/) | `RichText` with `xml` and `document`, every element, `headingOffset`, escaping |
| 06 | [richtext-components](06-richtext-components/) | `resolveLink`, `link`, `embed`, `custom`, defaults, unsafe links |
| 07 | [images](07-images/) | `ExpImage`, `srcset`, `sizes`, `loading`, `alt`, `safeImageUrl` |
| 08 | [errors](08-errors/) | errors in `useQuery` state |
| 09 | [cache-tags](09-cache-tags/) | `result`: cache tags, schema hash, request id |

Against a real site: drop `fetch: site.fetch` from the client and adjust the assertions to your content.
