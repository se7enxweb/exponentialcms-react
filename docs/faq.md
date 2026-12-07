# FAQ

**What this is.** Short answers about `@exponentialcms/react`. **When to use it.** Before opening an issue.

Quick example: *Can I use it without JSX?* Yes:

```ts
import { createElement } from 'react';
import { RichText } from '@exponentialcms/react';

export const body = createElement(RichText, { xml: '<section><paragraph>Hi</paragraph></section>' });
```

**Does `useQuery` cache across components?** No. One hook, one request. Use TanStack Query or SWR around the client
for a shared cache ([hooks.md](hooks.md#cache-and-sharing)).

**Can I use it in React Server Components?** `RichText`, `ExpImage` and `safeImageUrl` yes. The provider and the
hooks are client-only; in RSC call the client directly.

**Is there a `useMutation`?** No. Use `useExponentialClient()` and call `client.request` in an event handler.

**Subscriptions?** Not as a hook. Call `client.subscribe()` in an effect and abort it in the cleanup.

**Suspense?** Not supported by `useQuery`.

**Does it work with React Native?** The provider and `useQuery` do; `RichText` and `ExpImage` render DOM elements.

**Why does `RichText` not use the server's `html`?** To give you your own components (router links, embeds) and
to avoid `dangerouslySetInnerHTML`.

**Which React versions?** 18 or later as a peer; CI tests 19.

**Do I need `@exponentialcms/richtext` if I do not render rich text?** It is a peer dependency and must be installed;
bundlers drop it when you do not import `RichText`.

**Is it free?** MIT, GNU LGPL v2.1 or later, or GNU GPL v2.0 or later, at your choice (see [LICENSING.md](../LICENSING.md)).
