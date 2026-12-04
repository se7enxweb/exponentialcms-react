# Images in depth

**What this is.** `ExpImage`: which aliases to ask for, responsive `srcset` and `sizes`, lazy loading, alternative
text, and address safety. **When to use it.** Showing `ezimage` fields.

Quick example:

```tsx
import { ExpImage, type ImageValue } from '@exponentialcms/react';

export const Teaser = ({ image }: { image: ImageValue | null }) => (
  <ExpImage image={image} alias="medium" srcSetAliases={['small', 'medium', 'large']} sizes="(min-width: 800px) 50vw, 100vw" />
);
```

## Aliases

The server makes image **aliases** (named sizes such as `small`, `medium`, `large`, defined in the site's
`image.ini`). Ask for exactly the ones you render:

```graphql
image { alt variations(aliases: ["small", "medium", "large"]) { alias url width height } }
```

Asking for an alias the site does not define is refused (`BAD_USER_INPUT`). Each alias is made on first request on
the server, so a new alias costs time once.

## What is written

| Attribute | From |
|---|---|
| `src` | the `url` of `alias`, if it passes `safeImageUrl` |
| `width`, `height` | that variation's `width`, `height` when present |
| `alt` | `image.alt`, else the `alt` prop, else `''` |
| `srcSet` | each of `srcSetAliases` with a safe URL without spaces or commas and a width: `url 600w` |
| `sizes` | the prop, only when there is a `srcSet` |
| `className` | the prop |
| `loading` | the prop, default `lazy` |
| `decoding` | always `async` |

Renders **nothing** when `image` is null, the alias is not among the variations, or its URL is unsafe.

## Choosing `sizes`

`sizes` tells the browser how wide the image will be on screen, so it can choose from `srcset` before layout. Match
your CSS: a full-width hero is `100vw`; a two-column teaser `(min-width: 800px) 50vw, 100vw`. Without `sizes`, a
`srcset` with widths assumes `100vw`.

## Above the fold

The largest image of the first screen (the LCP image) should load at once: `loading="eager"`. Everything else stays
`lazy`.

## Alternative text

- An image with editorial `alt` text gets it.
- An image whose `alt` is `null` or missing gets the `alt` prop (default `''`).
- An empty string from the server is kept as `''` (decorative). If your editors leave `alt` empty by mistake, map it
  yourself before passing the image: `{ ...image, alt: image.alt || 'Photo' }`.

## Safety

`safeImageUrl` accepts `http:`, `https:` and site paths; it refuses `javascript:`, `data:`, `//other-host`, and
schemes hidden by spaces or control characters. Use it for any image address you render yourself.

## Known differences to the client's `imageAttributes`

`@exponentialcms/client` has `imageAttributes()`, a framework-neutral variant. As of this version, `ExpImage` differs
in two details: it writes `width` and `height` as the server sent them (the client's helper writes only positive
integers), and it treats an empty `alt` as set (the client's helper falls back on an empty `alt`). Neither is a
safety issue; they may be aligned in a later version.
