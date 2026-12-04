# Changelog

## 1.0.0 (not released yet)

- Updated: `RichText` takes `xml={undefined}` as well (renders nothing, like `null`), so `data?.node?.body?.xml` can be
  passed as it is.
- Updated: `ExpImage` writes `width`, `height` and `srcset` widths only as positive integers, and an empty `alt` from
  the server falls back to the `alt` prop, as the client's `imageAttributes()` does.
- Added: `useQuery(document, variables, { devtoolsLabel })` sends the label as `meta.component` of the request, so
  `@exponentialcms/devtools` shows cache tags, schema hash and request id per component; it is never sent to the
  server. Default: none.
- Updated: documentation: a guide per topic, deep dives on `useQuery`, rich text and images, an API reference generated
  from TSDoc with an example for every export, and 9 runnable examples; CI type-checks every code block of the docs
  and runs the examples.
- Added: `ExponentialProvider`, `useExponentialClient()`, `useQuery()`, `RichText`, `ExpImage`.
