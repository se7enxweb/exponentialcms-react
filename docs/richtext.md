# Rich text in depth

**What this is.** How `RichText` turns a stored `ezxmltext` field into React elements: every element and its output,
links, embeds, custom tags, safety, and performance. **When to use it.** Rendering article bodies, deciding how links
and embeds look in your site.

Quick example:

```tsx
import { RichText } from '@exponentialcms/react';

export const Body = ({ xml }: { xml: string | null }) => <RichText xml={xml} headingOffset={1} />;
```

## Where the XML comes from

Ask for the field's `xml` in your query. For a class `ng_article` with a rich text attribute `body`:

```graphql
{ node(urlAlias: "about") { ... on ng_article { body { xml } } } }
```

The `RichText` GraphQL type also offers `html`, `text` and `excerpt`. `html` is the server's own rendering: use
`RichText` when you want React elements (your own link and embed components, no `dangerouslySetInnerHTML`).

## Elements

The XML is parsed by `@exponentialcms/richtext` into a tree; `RichText` maps each node:

| Stored element | Tree node | React output |
|---|---|---|
| `<paragraph>` | paragraph | `<p>`; `align` of `left`, `right`, `center`, `justify` becomes `className="text-<align>"`; other values are dropped |
| `<section><header>` | heading (level by nesting) | `<h1>` to `<h6>`, plus `headingOffset`, clamped; `anchor_name` becomes `id` |
| `<strong>` | strong | `<strong>` |
| `<emphasize>` | emphasis | `<em>` |
| `<line>` | text and break | the line's content, then `<br>` |
| `<link>` | link | `<a>` or your `link` component; see below |
| `<anchor name>` | anchor | `<a id="name">` (nothing when the name is empty) |
| `<ul>`, `<ol>` with `<li>` | list | `<ul>`/`<ol>` with `<li>`, each item's blocks inside |
| `<table>` with `<tr>`, `<th>`, `<td>` | table | `<table>` (`<caption>` from `custom:caption`), `<tbody>`, `<tr>`, `<th>`/`<td>` with `colSpan`, `rowSpan` |
| `<literal>` | literal | `<pre>` with the text |
| `<embed>` (block), `<embed-inline>` | embed | your `embed` component, `inline` false/true; default nothing |
| `<custom name>` | custom | your `custom` component; default `<div data-custom>` (block) or `<span data-custom>` (inline) |
| an element the format does not know | custom, by its name | as custom: even `<script>` becomes `<div data-custom="script">` |

Not rendered (kept in the tree, available through `document`): table cell alignment, classes of elements, link
`className`, a table header row as `<thead>`.

## Links

For each link, in order:

1. `resolveLink(attributes)`, if given: a string is the address; `null` means no link; `undefined` means look
   further.
   Then `links`, if given (the field `links` of `RichText` in GraphQL, Exponential 6.0.15 and later:
   `body { xml links { urlId nodeId objectId href anchor } }`): the entry that names the link by `urlId`, `nodeId`,
   `objectId` or a remote id gives the address the site itself links to; `href: null` (the reader may not read the
   content) means no link. Otherwise the link's own `href`.
2. `anchor_name` is appended as `#anchor` when the address has no `#` yet.
3. The address must pass `safeHref`: `javascript:`, `data:`, `vbscript:` and similar become **plain text** (the
   children without a link).
4. `target="_blank"` is kept; any other target is dropped. The default `<a>` adds `rel="noopener noreferrer"` for
   `_blank`; your own `link` component gets `target` and must add `rel` itself.
5. `title` is passed through.

Links to content are stored by node, object or URL id (`node_id`, `object_id`, `url_id`), which only your site can
turn into addresses:

```tsx
import { RichText } from '@exponentialcms/react';

declare const aliases: Map<number, string>; // node id -> URL alias, from a query of your own

export const Body = ({ xml }: { xml: string }) => (
  <RichText
    xml={xml}
    resolveLink={(l) => {
      if (l.nodeId) return aliases.has(l.nodeId) ? `/${aliases.get(l.nodeId)}` : null;
      if (l.urlId) return null; // url_id needs the site's URL table: drop the link, keep the text
      return undefined;         // href links as stored
    }}
    link={({ href, children }) => <RouterLink href={href}>{children}</RouterLink>}
  />
);
```

## Embeds

`<embed object_id="5" view="embed" size="medium">` places another content object (usually an image) in the text.
`RichText` cannot fetch it: give an `embed` component that does, or that looks it up in data you fetched with the
page.

```tsx
import { RichText } from '@exponentialcms/react';

export const Body = ({ xml }: { xml: string }) => (
  <RichText xml={xml} embed={(e, inline) => (inline ? <span>[{e.objectId}]</span> : <EmbeddedObject id={e.objectId} />)} />
);
```

`<embed>` is a block embed (`inline: false`) even when it is stored inside a paragraph: the paragraph is split
around it. `<embed-inline>` is the inline one (`inline: true`).

## Custom tags

Custom tags (`<custom name="factbox">`) are site-specific blocks or inline marks. `attributes` holds their stored
attributes (`custom:title` ...). Without a `custom` component they render as a neutral wrapper with
`data-custom="<name>"`, so you can style them by CSS.

## Safety

- No HTML string is ever inserted: every piece of stored text is a React text node, which React escapes.
- Unsafe link addresses become text.
- Unknown elements become custom wrappers, never real elements of that name.
- Alignment classes come from a fixed list.
- Nesting depth and document size are bounded by the parser of `@exponentialcms/richtext`.

## Performance

Parsing happens on every render when you pass `xml`. For long texts or lists of teasers, parse once and pass the
tree:

```tsx
import { useMemo } from 'react';
import { parseRichText } from '@exponentialcms/richtext';
import { RichText } from '@exponentialcms/react';

export function Body({ xml }: { xml: string }) {
  const document = useMemo(() => parseRichText(xml), [xml]);
  return <RichText document={document} />;
}
```

Elements carry index keys; the tree is re-created when the XML changes, which is what you want for content.
