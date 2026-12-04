# SSR, SSG, React Server Components and the edge

**What this is.** How to use `@exponentialcms/react` in each rendering model: browser-only apps, server rendering,
React Server Components (Next.js App Router), loaders (React Router, Remix), static builds, and edge runtimes.
**When to use it.** Choosing where your queries run.

Quick example, a React Server Component (no hook, no provider needed):

```tsx
import { createClient, gql } from '@exponentialcms/client';
import { RichText } from '@exponentialcms/react';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'site' });
const Page = gql<{ node: { name: string; body?: { xml: string } } | null }, { alias: string }>`
  query Page($alias: String) { node(urlAlias: $alias) { name ... on ng_article { body { xml } } } }
`;

export default async function ArticlePage({ params }: { params: Promise<{ alias: string }> }) {
  const { alias } = await params;
  const { node } = await client.request(Page, { alias });
  if (!node) return <p>Not found</p>;
  return <article><h1>{node.name}</h1><RichText xml={node.body?.xml ?? null} headingOffset={1} /></article>;
}
```

## What works where

| Export | Browser | Server render (`renderToString`, streams) | React Server Component | Edge |
|---|---|---|---|---|
| `ExponentialProvider` | yes | yes | no (context is client-only); not needed there | as server |
| `useExponentialClient` | yes | yes | no | as server |
| `useQuery` | yes | renders `loading`, sends nothing | no (hooks are client-only) | as server |
| `RichText` | yes | yes | **yes** (no hooks, no state) | yes |
| `ExpImage` | yes | yes | **yes** | yes |
| `safeImageUrl` | yes | yes | yes | yes |

The package has no `"use client"` directive. In the Next.js App Router, import `useQuery` and the provider only from
files marked `'use client'`; `RichText` and `ExpImage` can be used in server components directly.

## Browser-only apps (Vite, single-page)

Provider at the root, `useQuery` in components. The site must allow your origin (CORS) and expose the headers you
read (`X-Exponential-Cache-Tags`, `X-GraphQL-Schema`, `X-Request-Id`). Never put a personal API key into the bundle:
anonymous reads, a public read key, or the visitor's OAuth token.

## Next.js App Router (React Server Components)

- Fetch in server components with the client (example above). Keys stay on the server.
- Tag Next's data cache with the answer's cache tags and purge from a webhook route:

```tsx
import { createClient, type FetchLike } from '@exponentialcms/client';

// a fetch that passes the cache tags of each query to Next's data cache
const tagged = (tags: string[]): FetchLike => (input, init) => fetch(input, { ...init, next: { tags } } as RequestInit);
export const server = createClient({ url: 'https://www.example.com', fetch: tagged(['exponential']) });
```

  The cache tags of an answer are known only after it arrives; `@exponentialcms/next` wires this up properly
  (tags per answer, a revalidation route, previews). Use it for Next.js.
- Client components that need live data use `useQuery` under a provider placed in a `'use client'` layout file.

## Server rendering with a provider (Express, Fastify, custom SSR)

Fetch first, render with the data as props:

```tsx
import { renderToString } from 'react-dom/server';
import { RichText } from '@exponentialcms/react';

export async function render(alias: string): Promise<string> {
  const { node } = await client.request<{ node: { name: string; body: { xml: string } } | null }>(
    'query ($alias: String) { node(urlAlias: $alias) { name ... on ng_article { body { xml } } } }',
    { alias },
  );
  return node ? renderToString(<article><h1>{node.name}</h1><RichText xml={node.body.xml} /></article>) : '';
}
```

If the same tree hydrates in the browser and contains `useQuery`, the hook starts its request after hydration. To
avoid fetching twice, pass the server's data in and `skip` the hook while it is present.

## React Router and Remix loaders

Query in the loader (on the server), render in the component:

```tsx
import { RichText } from '@exponentialcms/react';

export async function loader({ params }: { params: { alias?: string } }) {
  return client.request<{ node: { name: string; body: { xml: string } } | null }>(
    'query ($alias: String) { node(urlAlias: $alias) { name ... on ng_article { body { xml } } } }',
    { alias: params.alias ?? '' },
  );
}

export default function Route({ loaderData }: { loaderData: Awaited<ReturnType<typeof loader>> }) {
  return loaderData.node ? <RichText xml={loaderData.node.body.xml} /> : <p>Not found</p>;
}
```

`@exponentialcms/react-router` adds route helpers (previews, cache headers).

## Static builds

At build time, query with a key, render to strings, write files. `RichText` and `ExpImage` are deterministic: the
same data gives the same HTML. Rebuild on webhooks from the site.

## Edge runtimes

`RichText`, `ExpImage` and the client run on Cloudflare Workers, Vercel and Netlify edge functions and Deno Deploy with
React's streaming renderer for web streams (`renderToReadableStream`). Nothing in this package uses Node APIs.

## Drafts and previews

A page that renders a draft (`preview(token:)`) must not be cached by a CDN. Fetch the draft on the server and send
the page with `Cache-Control: private, no-store` (`makePrivate` of `@exponentialcms/client`).
