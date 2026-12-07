# @exponentialcms/react

[![CI](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/ci.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/ci.yml) [![Live integration](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/live.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/live.yml) [![License: MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later](https://img.shields.io/badge/license-MIT%20OR%20LGPL--2.1--or--later%20OR%20GPL--2.0--or--later-blue)](LICENSING.md)

React bindings for [Exponential](https://github.com/se7enxweb/exponential), for React developers who build a site or
an app on its GraphQL API: a provider for the client, a query hook, a rich text renderer that builds React elements
(no HTML strings), and an image component for image aliases. The renderers work in server components too.

## Install

```bash
npm i @exponentialcms/react @exponentialcms/client @exponentialcms/richtext react
```

> Not on npm yet: until the first release, install from GitHub instead:
> `npm i github:se7enxweb/exponentialcms-react github:se7enxweb/exponentialcms-client github:se7enxweb/exponentialcms-richtext`.

Peer dependencies: `react` 18 or later (CI tests React 19), `@exponentialcms/client` ^1.0.0 and
`@exponentialcms/richtext` ^1.0.0. Exponential 6.0 or later with the GraphQL API switched on; the field `links` of
rich text needs Exponential 6.0.15 or later (main). More: [docs/installation.md](docs/installation.md).

## Quick start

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
- `<RichText xml | document>` renders the stored rich text with React elements; `links` (the field `links` of
  `RichText`: the addresses the server resolved for links into the site), `resolveLink`, `link` (your router's link),
  `embed` and `custom` render what belongs to your site; unsafe addresses are dropped.
- `<ExpImage image alias srcSetAliases sizes>` renders one alias with width and height, and a srcset of others.


### 5-minute Hello World

Exponential 6 with Velocity in a container, a React or Vue app on Vite, a typed query on the page:

```sh
# 1. Exponential 6 (Velocity, SQLite) in Docker, the GraphQL API switched on; prints the .env lines
npx github:se7enxweb/create-exponentialcms server

# 2. The app (--framework react or vue); --sdk-source github until the packages are on npm
npx github:se7enxweb/create-exponentialcms my-site --sdk-source github --framework react --url http://localhost:8080 --siteaccess site --yes

# 3. Run it, then open http://localhost:5173
cd my-site && npm install && npm run dev
```

The page shows the name of the site's front page and the content below it. The whole walk-through, React and Vue side
by side, with troubleshooting: [create-exponentialcms getting started](https://github.com/se7enxweb/create-exponentialcms/blob/main/docs/getting-started.md).

The app's `src/App.tsx`, the typed query in about ten lines:

```tsx
// src/App.tsx
import { gql } from '@exponentialcms/client';
import { useQuery } from '@exponentialcms/react';

type Item = { id: number; name: string };
const Home = gql<{ node: (Item & { children: { nodes: Item[] } }) | null }, { alias: string }>`
  query Home($alias: String) { node(urlAlias: $alias) { id name children { nodes { id name } } } }`;

export default function App() {
  const { data, loading, error } = useQuery(Home, { alias: '' });
  if (loading && !data) return <p>Loading</p>;
  if (error || !data?.node) return <p>Could not load the page: {error?.message ?? 'not found'}</p>;
  return (
    <main>
      <h1>{data.node.name}</h1>
      <ul>{data.node.children.nodes.map((child) => <li key={child.id}>{child.name}</li>)}</ul>
    </main>
  );
}
```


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

## API reference

Every export with its signature and an example: [docs/api-reference.md](docs/api-reference.md) (generated from the
TSDoc of the source by `npm run docs:api`).

| Export | Entry | What it is |
|---|---|---|
| `ExponentialProvider`, `useExponentialClient` | `.` | one client for the tree |
| `useQuery`, `QueryOptions`, `QueryState` | `.` | runs a query in the browser |
| `RichText`, `RichTextProps`, `RichTextComponents` | `.` and `./server` | rich text (`ezxmltext`) as React elements |
| `ExpImage`, `ExpImageProps`, `ImageValue`, `safeImageUrl` | `.` and `./server` | an `<img>` of an image alias |

## React Server Components

`@exponentialcms/react/server` holds the parts that are safe in a server component (Next.js App Router, React
Router 7 RSC): `RichText`, `ExpImage` and `safeImageUrl`. Nothing there creates a context or uses a hook. The main
entry's provider and `useQuery` live in modules marked `'use client'`, so a server component that imports the main
entry gets client references instead of a crash.

```tsx
// app/[[...path]]/page.tsx: a server component
import { ExpImage, RichText } from '@exponentialcms/react/server';

export default function Article({ body, image }: { body: string; image: Parameters<typeof ExpImage>[0]['image'] }) {
  return (
    <article>
      <RichText xml={body} />
      <ExpImage image={image} alias="medium" />
    </article>
  );
}
```

CI loads the built server entry under the `react-server` condition (where React has no `createContext`) and checks
the `'use client'` directives of both builds (`npm run check:cjs`).

## Configuration

The props in short; every prop with its full description: [docs/configuration.md](docs/configuration.md). The
client's own options (`url`, `siteaccess`, `auth`, retries, timeouts) belong to `createClient` of
`@exponentialcms/client`.

| Component / hook | Option | Type | Default |
|---|---|---|---|
| `ExponentialProvider` | `client` | `ExponentialClient` | (required) |
| `useQuery` | `options.skip` | `boolean` | `false` |
| `useQuery` | `options.devtoolsLabel` | `string` | none |
| `RichText` | `xml` / `document` | `string \| null \| undefined` / `RichTextDocument` | none (renders nothing) |
| `RichText` | `headingOffset` | `number` | `0` |
| `RichText` | `resolveLink` | `(attributes) => string \| null \| undefined` | none |
| `RichText` | `links` | `readonly RichTextLink[] \| null` | none |
| `RichText` | `link`, `embed`, `custom` | component functions | `<a>`, nothing, `data-custom` wrapper |
| `ExpImage` | `image`, `alias` | `ImageValue \| null \| undefined`, `string` | (required) |
| `ExpImage` | `srcSetAliases` | `string[]` | `[]` |
| `ExpImage` | `sizes`, `className` | `string` | none |
| `ExpImage` | `loading` | `'lazy' \| 'eager'` | `'lazy'` |
| `ExpImage` | `alt` | `string` | `''` (used when the image has none) |

## Errors

The package defines no error classes of its own. Errors of the request are the client's (`ExponentialError` and its
subclasses) and land in `useQuery().error`; they are never thrown. More: [docs/errors-and-retries.md](docs/errors-and-retries.md).

| Error | When | Where |
|---|---|---|
| `ExponentialGraphQLError`, `ExponentialHttpError`, `ExponentialRateLimitError`, `ExponentialNetworkError`, `ExponentialTimeoutError`, `ExponentialShieldChallengeError` | the request failed | `useQuery().error` |
| `ExponentialAbortError` | your own abort (unmount, new variables) | nowhere: aborted requests never update state |
| `Error('useExponentialClient needs an <ExponentialProvider ...')` | a hook outside a provider | thrown during render |
| `XmlParseError` (of `@exponentialcms/richtext`) | `RichText` got XML that does not parse | thrown during render: use an error boundary |

## Runtime compatibility

| Runtime | Supported | Tested in CI |
|---|---|---|
| Node.js 20, 22, 24 (server rendering, tests) | yes | yes |
| React 19 | yes | yes (unit tests render with `react-dom/server` and happy-dom) |
| React 18 | yes (peer `>=18`) | not tested in CI: the package uses only `createElement`, context and hooks that React 18 has |
| React Server Components (`./server` entry) | yes | yes (the built entry is loaded under the `react-server` condition) |
| Browsers | current | not tested in CI: standard React DOM output, no browser-specific API |
| Bun, Deno, Cloudflare Workers | expected | not tested in CI: plain ES modules over React and the client |
| Next.js, React Router, Remix, Vite | yes | not tested in CI here (see the framework packages) |
| Exponential | 6.0 or later, GraphQL API on | through the client's contract tests |

## Security

- **API keys and tokens**: this package never reads environment variables and holds no credential; the client you
  pass does. Never build a browser client with a personal API key: a key in the bundle is public. In the browser use
  anonymous access or a visitor's own OAuth token; keep keys on the server (server components, route handlers).
- **Rich text** is built as React elements: React escapes every text, no HTML string is inserted, link addresses
  pass `safeHref` (`javascript:` and `data:` become plain text), `target="_blank"` links get
  `rel="noopener noreferrer"`, unknown tags become neutral `data-custom` wrappers.
- **Images**: `ExpImage` and `safeImageUrl` accept only `http(s):` addresses and site paths; width, height and srcset
  widths only as positive integers.
- What your own `link`, `embed` and `custom` components render is your responsibility. More: [docs/security.md](docs/security.md).

## Related packages

- [@exponentialcms/client](https://github.com/se7enxweb/exponentialcms-client): the GraphQL client the provider holds.
- [@exponentialcms/richtext](https://github.com/se7enxweb/exponentialcms-richtext): the rich text parser `RichText` uses.
- [@exponentialcms/next](https://github.com/se7enxweb/exponentialcms-next): Next.js App Router (revalidation, preview); re-exports `RichText` and `ExpImage`.
- [@exponentialcms/react-router](https://github.com/se7enxweb/exponentialcms-react-router): React Router 7 and Remix loaders; re-exports `RichText` and `ExpImage`.
- [@exponentialcms/expo](https://github.com/se7enxweb/exponentialcms-expo): React Native components for apps.
- [@exponentialcms/devtools](https://github.com/se7enxweb/exponentialcms-devtools): cache tags and request ids per component (`devtoolsLabel`).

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


Exponential itself: [doc.exponential.earth](https://doc.exponential.earth/) and
[github.com/se7enxweb/exponential](https://github.com/se7enxweb/exponential).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The checks CI runs:

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build && npm run docs:check && npm run examples
```

## License

Available under the MIT License, the GNU Lesser General Public License v2.1 or later, or the GNU General Public
License v2.0 or later, at your choice: `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later`.

Copyright (c) 2026 7x (se7enx.com); Copyright (C) Exponential Foundation and 7x. See [LICENSING.md](LICENSING.md)
and the license texts [LICENSE-MIT](LICENSE-MIT), [LICENSE-LGPL-2.1-or-later](LICENSE-LGPL-2.1-or-later) and
[LICENSE-GPL-2.0-or-later](LICENSE-GPL-2.0-or-later).
