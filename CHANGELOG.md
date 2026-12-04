# Changelog

## 1.0.0 (not released yet)

- Added: `useQuery(document, variables, { devtoolsLabel })` sends the label as `meta.component` of the request, so
  `@exponentialcms/devtools` shows cache tags, schema hash and request id per component; it is never sent to the
  server. Default: none.
- Updated: documentation: a guide per topic, deep dives on `useQuery`, rich text and images, an API reference generated
  from TSDoc with an example for every export, and 9 runnable examples; CI type-checks every code block of the docs
  and runs the examples.
- Added: `ExponentialProvider`, `useExponentialClient()`, `useQuery()`, `RichText`, `ExpImage`.
