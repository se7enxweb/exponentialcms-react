# Getting started

**What this is.** A guided first hour with `@exponentialcms/react`: install, provide a client, query in a component,
render rich text and images, and choose between browser and server rendering. **When to use it.** You know React and
want to show content from an Exponential site.

Quick example:

```tsx
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, useQuery } from '@exponentialcms/react';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'site' });

function SiteName() {
  const { data } = useQuery<{ siteaccess: { name: string } }>('{ siteaccess { name } }');
  return <p>{data?.siteaccess.name}</p>;
}

export const App = () => <ExponentialProvider client={client}><SiteName /></ExponentialProvider>;
```

## What the package gives you

| Export | Kind | Does |
|---|---|---|
| `ExponentialProvider` | component | makes a client available to the tree |
| `useExponentialClient` | hook | the provider's client, for mutations and anything the hooks do not cover |
| `useQuery` | hook | runs a query in the browser, follows its variables, keeps data while reloading |
| `RichText` | component | renders an `ezxmltext` field as React elements, never as an HTML string |
| `ExpImage` | component | an `<img>` of an image alias with width, height and a `srcset` |
| `safeImageUrl` | function | the address check `ExpImage` uses |

Everything else (signing in, errors, cache tags, persisted queries, webhooks) comes from `@exponentialcms/client`;
parsing rich text from `@exponentialcms/richtext`. This package is the thin React layer on top.

## Step 1: install

```bash
npm install @exponentialcms/react @exponentialcms/client @exponentialcms/richtext react react-dom
```

`react` (18 or later), `@exponentialcms/client` and `@exponentialcms/richtext` are **peer dependencies**: your app
installs them, so there is exactly one copy of each. See [installation.md](installation.md).

## Step 2: one client, one provider

Create the client **outside** any component (a module of its own), so every render sees the same object:

```tsx
// src/exponential.ts
import { createClient } from '@exponentialcms/client';

export const exponential = createClient({ url: 'https://www.example.com', siteaccess: 'site' });
```

```tsx
// src/main.tsx
import { createRoot } from 'react-dom/client';
import { ExponentialProvider } from '@exponentialcms/react';

declare const exponential: import('@exponentialcms/client').ExponentialClient;
declare function App(): React.ReactNode;

createRoot(document.getElementById('root')!).render(
  <ExponentialProvider client={exponential}>
    <App />
  </ExponentialProvider>,
);
```

A client created inside a component body is a new object on every render, and `useQuery` would start a new request
each time.

## Step 3: query

```tsx
import { gql } from '@exponentialcms/client';
import { useQuery } from '@exponentialcms/react';

const Latest = gql<{ children: { nodes: { name: string; url: string | null }[] } }, { parent: number }>`
  query Latest($parent: Int!) {
    children(parentId: $parent, classes: ["ng_article"], sortField: PUBLISHED, sortOrder: DESC, limit: 5) {
      nodes { name url }
    }
  }
`;

export function LatestArticles({ parent }: { parent: number }) {
  const { data, loading, error } = useQuery(Latest, { parent });
  if (error) return <p role="alert">Could not load the articles.</p>;
  if (loading && !data) return <p>Loading</p>;
  return (
    <ul>
      {data?.children.nodes.map((n) => <li key={n.url ?? n.name}><a href={n.url ?? '#'}>{n.name}</a></li>)}
    </ul>
  );
}
```

- The first render has `loading: true` and no data; the answer arrives in an effect.
- When `parent` changes, the old request is aborted and a new one starts; the old list stays on screen meanwhile.

## Step 4: rich text and images

Ask for the rich text field's `xml` and the image aliases you render:

```tsx
import { gql } from '@exponentialcms/client';
import { ExpImage, RichText, useQuery, type ImageValue } from '@exponentialcms/react';

const Article = gql<{ node: { name: string; image?: ImageValue | null; body?: { xml: string } } | null }, { alias: string }>`
  query Article($alias: String) {
    node(urlAlias: $alias) {
      name
      ... on ng_article {
        image { alt variations(aliases: ["small", "large"]) { alias url width height } }
        body { xml }
      }
    }
  }
`;

export function ArticlePage({ alias }: { alias: string }) {
  const { data } = useQuery(Article, { alias });
  const node = data?.node;
  if (!node) return null;
  return (
    <article>
      <h1>{node.name}</h1>
      <ExpImage image={node.image} alias="small" srcSetAliases={['small', 'large']} sizes="100vw" />
      <RichText xml={node.body?.xml ?? null} headingOffset={1} resolveLink={(l) => (l.nodeId ? `/node/${l.nodeId}` : undefined)} />
    </article>
  );
}
```

## Step 5: decide where to fetch

| Your app | Fetch with | Read |
|---|---|---|
| a single-page app (Vite, CRA) | `useQuery` | this page |
| Next.js App Router, React Server Components | the client in the server component; `RichText` and `ExpImage` render there too | [rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md) |
| React Router / Remix loaders | the client in the loader | [rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md) |
| a static build | the client at build time | [rendering-ssr-ssg-edge.md](rendering-ssr-ssg-edge.md) |

`useQuery` does nothing on the server: effects do not run there.

## Where next

| You want to | Read |
|---|---|
| every prop and option | [configuration.md](configuration.md) |
| how `useQuery` behaves in every case | [hooks.md](hooks.md) |
| every rich text element and your own components for links, embeds, custom tags | [richtext.md](richtext.md) |
| responsive images | [images.md](images.md) |
| copy-paste programs | [examples/](../examples/README.md) |
