# Documentation of @exponentialcms/react

**What this is.** The map of the documentation of `@exponentialcms/react`, the React bindings for Exponential: a
provider, a query hook, a rich text renderer and an image component. **When to use it.** Start here.

Quick example:

```tsx
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, RichText, useQuery } from '@exponentialcms/react';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'site' });
function About() {
  const { data } = useQuery<{ node: { body?: { xml: string } } | null }>('{ node(urlAlias: "about") { ... on ng_article { body { xml } } } }');
  return <RichText xml={data?.node?.body?.xml ?? null} />;
}
export const App = () => <ExponentialProvider client={client}><About /></ExponentialProvider>;
```

## Start here

| You are | Read, in this order |
|---|---|
| **new to Exponential or React data fetching** | [getting-started.md](getting-started.md), [exponential-background.md](exponential-background.md), [examples 01 to 04](../examples/README.md), [glossary.md](glossary.md) |
| **a framework developer** (Next.js, Remix, Vite) | [rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md), [hooks.md](hooks.md), [richtext.md](richtext.md), [images.md](images.md), [caching.md](caching.md), [testing.md](testing.md) |
| **operations** | [security.md](security.md), [performance.md](performance.md), [troubleshooting.md](troubleshooting.md), [authentication.md](authentication.md) |
| **a maintainer** | [maintainers.md](maintainers.md), [api-reference.md](api-reference.md), [upgrading.md](upgrading.md) |

## All pages

| Page | Covers |
|---|---|
| [getting-started.md](getting-started.md) | the first hour |
| [installation.md](installation.md) | package managers, peers, versions |
| [configuration.md](configuration.md) | every prop and option |
| [api-reference.md](api-reference.md) | every export, generated from TSDoc |
| [hooks.md](hooks.md) | `useQuery` in depth |
| [richtext.md](richtext.md) | every rich text element, links, embeds, custom tags |
| [images.md](images.md) | `ExpImage`, aliases, `srcset`, `sizes` |
| [rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md) | browser, SSR, RSC, loaders, static, edge |
| [authentication.md](authentication.md) | credentials through the client |
| [errors-and-retries.md](errors-and-retries.md) | what reaches components |
| [caching.md](caching.md) | browser and server caching |
| [i18n.md](i18n.md) | languages and siteaccesses |
| [testing.md](testing.md) | the mock, a DOM, assertions |
| [security.md](security.md) | protections and your part |
| [performance.md](performance.md) | the checklist |
| [troubleshooting.md](troubleshooting.md), [faq.md](faq.md) | help |
| [exponential-background.md](exponential-background.md) | the server |
| [glossary.md](glossary.md), [upgrading.md](upgrading.md), [maintainers.md](maintainers.md) | terms, policy, development |

Every TypeScript and TSX block in these pages is compiled in CI against the built package.
