# @exponentialcms/react

[![CI](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/ci.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/ci.yml) [![Live integration](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/live.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/live.yml)

React bindings for [Exponential](https://github.com/se7enxweb/exponential): a provider for the client, a query hook,
a rich text renderer that builds React elements (no HTML strings), and an image component for image aliases.

> Status: 1.0.0, not published yet. Peers: `react` 18 or later, `@exponentialcms/client`, `@exponentialcms/richtext`.

```tsx
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, useQuery, RichText, ExpImage } from '@exponentialcms/react';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'site' });

function Article({ alias }: { alias: string }) {
  const { data, loading, error } = useQuery<{ node: Article | null }>(
    `query ($alias: String) { node(urlAlias: $alias) { name ... on ng_article {
        image { alt variations(aliases: ["small", "large"]) { alias url width height } }
        body { xml } } } }`,
    { alias },
  );
  if (loading) return <p>Loading</p>;
  if (error || !data?.node) return <p>Not found</p>;
  return (
    <article>
      <h1>{data.node.name}</h1>
      <ExpImage image={data.node.image} alias="small" srcSetAliases={['small', 'large']} sizes="100vw" />
      <RichText xml={data.node.body.xml} headingOffset={1}
                resolveLink={(l) => (l.nodeId ? `/node/${l.nodeId}` : undefined)}
                embed={(e) => <EmbeddedObject id={e.objectId} />} />
    </article>
  );
}

export default () => <ExponentialProvider client={client}><Article alias="about" /></ExponentialProvider>;
```

- `useQuery(document, variables, { skip })` runs in the browser: `data`, `result` (cache tags, schema hash, request
  id), `error`, `loading`, `refetch()`. A change of the variables aborts the old request. On the server (React
  Server Components, Next.js), call the client directly instead.
- `<RichText xml | document>` renders the stored rich text with React elements; `resolveLink`, `link` (your router's
  link), `embed` and `custom` render what belongs to your site; unsafe addresses are dropped.
- `<ExpImage image alias srcSetAliases sizes>` renders one alias with width and height, and a srcset of others.


## Features

- **`ExponentialProvider`** and **`useExponentialClient`**: one client for the tree, nested providers for another
  siteaccess or a visitor's token.
- **`useQuery`**: runs a query in the browser, follows its variables (compared by JSON), aborts stale requests, keeps
  the last data while reloading, exposes the whole result (cache tags, schema hash, request id), `skip` and
  `refetch`; errors in state, never thrown.
- **`RichText`**: `ezxmltext` to React elements, with your link, embed and custom-tag components, heading offsets,
  unsafe addresses dropped, no HTML strings.
- **`ExpImage`**: an image alias with width, height, a `srcset` of other aliases, `sizes`, lazy loading; unsafe
  addresses never rendered.
- Server components and server rendering: `RichText` and `ExpImage` have no hooks and render anywhere.

## Compatibility

| | Supported | Tested in CI |
|---|---|---|
| React | 18 and later (peer) | 19 |
| Node.js (SSR, tests) | 20, 22, 24 | yes |
| Browsers | current | no (standard APIs) |
| Next.js App Router, React Router, Remix, Vite | yes | no (see the framework packages) |
| Exponential | 6.0 and later, GraphQL API on | through the client's contract tests |

## Documentation

Start at **[docs/README.md](docs/README.md)** (reading paths for beginners, framework developers, operations and
maintainers).

| | |
|---|---|
| [Getting started](docs/getting-started.md) | the first hour |
| [Installation](docs/installation.md) | peers and versions |
| [Configuration](docs/configuration.md) | every prop and option |
| [API reference](docs/api-reference.md) | every export |
| [useQuery in depth](docs/hooks.md), [Rich text](docs/richtext.md), [Images](docs/images.md) | deep dives |
| [SSR, SSG, RSC and the edge](docs/rendering-ssr-ssg-edge.md) | where to fetch |
| [Authentication](docs/authentication.md), [Errors](docs/errors-and-retries.md), [Caching](docs/caching.md), [Languages](docs/i18n.md) | guides |
| [Testing](docs/testing.md), [Security](docs/security.md), [Performance](docs/performance.md) | guides |
| [Troubleshooting](docs/troubleshooting.md), [FAQ](docs/faq.md), [Glossary](docs/glossary.md) | help |
| [Exponential background](docs/exponential-background.md), [Upgrading](docs/upgrading.md), [Maintainers](docs/maintainers.md) | reference |
| [Examples](examples/README.md) | 9 runnable programs |

## Development

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build && npm run docs:check && npm run examples
```

## License

GNU General Public License v2.0 or (at your option) any later version. Copyright (C) Exponential Foundation and 7x.
