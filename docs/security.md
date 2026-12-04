# Security

**What this is.** What `@exponentialcms/react` protects against, and what remains your job. **When to use it.**
Before going live, and when reviewing components that render CMS content.

Quick example, rich text without `dangerouslySetInnerHTML`:

```tsx
import { RichText } from '@exponentialcms/react';

// never: <div dangerouslySetInnerHTML={{ __html: body.html }} />
export const Safe = ({ xml }: { xml: string }) => <RichText xml={xml} />;
```

## What the package does

| Risk | Protection |
|---|---|
| script in editors' content | `RichText` builds React elements; text is escaped by React; no HTML string is inserted |
| `javascript:` or `data:` links | link addresses pass `safeHref`; unsafe ones render as plain text |
| unknown or dangerous elements (`<script>`, `<iframe>`) in stored XML | become neutral `data-custom` wrappers |
| attribute injection through alignment | only `left`, `right`, `center`, `justify` become a class |
| reverse tabnabbing | the default link adds `rel="noopener noreferrer"` to `target="_blank"` |
| unsafe image addresses | `ExpImage` and `safeImageUrl` pass only `http(s):` and site paths; unsafe `srcset` entries are left out |
| keys in the bundle | the package never reads environment variables or holds credentials; the client you pass does |

## Your job

- **Keys**: never construct a client with a personal API key in browser code. See [authentication.md](authentication.md).
- **Your components**: `link`, `embed` and `custom` components you pass to `RichText` render what they like. Escape
  attributes of custom tags if you put them into URLs or `style`; add `rel` for `_blank` in your `link`.
- **`html` fields**: if you render the server's `html` of a rich text with `dangerouslySetInnerHTML`, you trust it
  fully. Prefer `RichText`.
- **Previews**: drafts rendered on a server must be sent `private, no-store`.
- **Query variables from the URL**: always as variables, never interpolated into query text.

## Reporting

Report vulnerabilities privately to the maintainers (info@se7enx.com or the repository's security policy), not in a
public issue.
