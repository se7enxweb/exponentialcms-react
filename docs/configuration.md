# Configuration reference

**What this is.** Every prop, option and return field of `@exponentialcms/react`, with its type, default and an
example. **When to use it.** Whenever you set one and want to know exactly what it does. The client's own options
(`url`, `siteaccess`, `auth`, retries, timeouts) are configured on `createClient` from `@exponentialcms/client`; they
are summarized at the end.

Quick example, everything at once:

```tsx
import { createClient } from '@exponentialcms/client';
import { ExpImage, ExponentialProvider, RichText, useQuery, type ImageValue } from '@exponentialcms/react';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'site', timeoutMs: 10_000 });

function Page({ alias, ready }: { alias: string; ready: boolean }) {
  const { data } = useQuery<{ node: { image: ImageValue | null; body: { xml: string } } | null }>(
    'query ($alias: String) { node(urlAlias: $alias) { ... on ng_article { image { alt variations(aliases: ["m", "l"]) { alias url width height } } body { xml } } } }',
    { alias },
    { skip: !ready },
  );
  return (
    <>
      <ExpImage image={data?.node?.image} alias="m" srcSetAliases={['m', 'l']} sizes="100vw" className="hero" loading="eager" alt="" />
      <RichText xml={data?.node?.body.xml} headingOffset={1} resolveLink={() => undefined} link={(p) => <a href={p.href}>{p.children}</a>}
                embed={() => null} custom={(_n, _a, children) => <>{children}</>} />
    </>
  );
}
export const App = () => <ExponentialProvider client={client}><Page alias="about" ready /></ExponentialProvider>;
```

## `ExponentialProvider` props

| Prop | Type | Default | Description |
|---|---|---|---|
| `client` | `ExponentialClient` | (required) | The client the hooks below use. Keep the same object between renders. |
| `children` | `ReactNode` | none | The tree. |

Nest providers to use another client in a subtree (another siteaccess, a visitor's token).

## `useQuery(document, variables?, options?)`

| Parameter | Type | Default | Description |
|---|---|---|---|
| `document` | `TypedDocument<TData, TVariables> \| string` | (required) | The query. Compared by value: an equal string does not restart it. |
| `variables` | `TVariables` (a record) | none | Plain JSON values. Compared by `JSON.stringify`: a change of the JSON restarts the query. |
| `options.skip` | `boolean` | `false` | Do not run the query (yet). The last `data` stays. |
| `options.devtoolsLabel` | `string` | none | A name for the requests of this hook, sent as `meta: { component }` of the client request. Only client middleware sees it (the server never does); `@exponentialcms/devtools` groups cache tags, schema hashes and request ids by it. A changed label runs the query again. |

Type parameters: `TData` (the answer's `data`), `TVariables` (defaults to `Record<string, unknown>`). With a `gql`
document both are inferred.

### Returned `QueryState<TData>`

| Field | Type | Description |
|---|---|---|
| `data` | `TData \| undefined` | The last answer's data. Stays while a new request loads, after an error, and while skipped. |
| `result` | `ClientResult<TData> \| undefined` | The last whole result: `cacheTags`, `schemaHash`, `requestId`, `cacheState`, `rateLimit`, `status`, `errors`, `extensions`. |
| `error` | `ExponentialError \| Error \| undefined` | The last request's failure; cleared when a new request starts. |
| `loading` | `boolean` | A request is running. Starts as `!skip`. |
| `refetch` | `() => void` | Runs the query again with the same variables. Stable between renders. |

## `RichText` props

| Prop | Type | Default | Description |
|---|---|---|---|
| `xml` | `string \| null \| undefined` | none | The stored XML of an `ezxmltext` field (`body { xml }`). Missing, `undefined`, `null` or empty renders nothing, so `data?.node?.body?.xml` can be passed as it is. |
| `document` | `RichTextDocument` | none | A tree of `parseRichText()`; wins over `xml`. Parse once, render many times. |
| `headingOffset` | `number` | `0` | Added to every heading level; the result stays within 1 to 6. Use `1` when the page has its own `<h1>`. |
| `resolveLink` | `(attributes: LinkAttributes) => string \| null \| undefined` | none | The address of a link: a string (checked by `safeHref`), `undefined` (use `links`, then the link's own `href`), `null` (no link, text only). |
| `links` | `readonly RichTextLink[] \| null \| undefined` | none | The field `links` of `RichText` (`body { xml links { urlId nodeId objectId href anchor } }`, Exponential 6.0.15 and later): addresses of links into the site, resolved by the server with the reader's rights. Used for a link `resolveLink` leaves `undefined`. |
| `link` | `(props: { href; target?; title?; children }) => ReactNode` | `<a>` | Your link component (a router link). `target` is `'_blank'` or absent. Add `rel` yourself for `_blank`. |
| `embed` | `(attributes: EmbedAttributes, inline: boolean) => ReactNode` | renders nothing | An embedded object (`object_id`, `node_id`, `view`, `size`, `align`, `class`, `raw`). |
| `custom` | `(name, attributes, children, inline) => ReactNode` | `<span data-custom>` / `<div data-custom>` | A custom tag (`factbox`, `quote` ...). `children` is its rendered content. |

`LinkAttributes`: `href`, `urlId`, `nodeId`, `objectId`, `objectRemoteId`, `nodeRemoteId`, `anchor`, `target`,
`title`, `className` (from `@exponentialcms/richtext`).

## `ExpImage` props

| Prop | Type | Default | Description |
|---|---|---|---|
| `image` | `ImageValue \| null \| undefined` | (required) | The Image value: `alt` and `variations`. `null` renders nothing. |
| `alias` | `string` | (required) | The alias for `src`, `width`, `height`. Must be among the variations asked for. |
| `srcSetAliases` | `string[]` | `[]` | Aliases for `srcset`, each with its width (`url 600w`). |
| `sizes` | `string` | none | The `sizes` attribute; written only with a `srcset`. |
| `className` | `string` | none | The `class` attribute. |
| `loading` | `'lazy' \| 'eager'` | `'lazy'` | Use `eager` above the fold. |
| `alt` | `string` | `''` | Used when the image's own `alt` is missing, `null` or empty. |

Always written: `decoding="async"`.

### `ImageValue`

| Field | Type | |
|---|---|---|
| `alt` | `string \| null` (optional) | the image's alternative text |
| `variations` | `{ alias, url, width, height }[]` (optional) | from `variations(aliases: [...])` |

## `safeImageUrl(url)`

| Parameter | Type | Returns |
|---|---|---|
| `url` | `string \| null \| undefined` | the trimmed address when it is `http:`, `https:` or a path; else `null` |

## Client options (from `@exponentialcms/client`)

| Option | Default | |
|---|---|---|
| `url` | (required) | the site or its `/api/graphql` |
| `siteaccess` | the host's | `X-Siteaccess` |
| `auth` | anonymous | `apiKey()` on servers only, `bearerToken()` for signed-in visitors |
| `acceptLanguage` | none | language of error messages |
| `timeoutMs` | 30 000 | per attempt |
| `retry` | 3 attempts for queries | `false` for none |
| `fetch` | `globalThis.fetch` | a mock in tests |
| `middleware` | none | logging, tracing |

The client's documentation lists them in full.
