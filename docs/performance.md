# Performance

**What this is.** What costs time in `@exponentialcms/react` and how to keep pages fast. **When to use it.** Slow
pages, many requests, large rich texts.

Quick example, parse rich text once:

```tsx
import { useMemo } from 'react';
import { parseRichText } from '@exponentialcms/richtext';
import { RichText } from '@exponentialcms/react';

export function Body({ xml }: { xml: string }) {
  const document = useMemo(() => parseRichText(xml), [xml]);
  return <RichText document={document} />;
}
```

## Checklist

1. **Fetch on the server** when you can (RSC, loaders, SSR): one request per page, cacheable, no waterfall in the
   browser.
2. **One query per page**, not per component: GraphQL fetches the page, menu and footer in one request.
3. **Stable client and variables**: a client created during render, or variables whose key order changes, refetch on
   every render. See [hooks.md](hooks.md#what-restarts-the-query).
4. **Parse rich text once** (`document` prop with `useMemo`) for long texts and lists.
5. **Ask only for the image aliases you render**; `loading="eager"` only for the largest image above the fold; give
   `sizes` with every `srcset`.
6. **Persisted queries** for public pages (called with the client): answered from the server's cache.
7. **Bundle size**: the package is tree-shakable and has no runtime dependencies of its own; `RichText` pulls in
   `@exponentialcms/richtext` only when imported.

## Measured costs

| Work | Cost |
|---|---|
| `useQuery` overhead per render | one `JSON.stringify` of the variables |
| `RichText` of an 800-byte text | well under a millisecond (parse and elements) |
| a cached persisted query on the server | about 1 ms |
| an ad-hoc query on the server | about 50 ms |

Server figures are from Exponential's own benchmark; see [exponential-background.md](exponential-background.md).
