# Changelog

## 1.0.3 (2026-12-10)

- Updated: Published from GitHub Actions with npm provenance: the package page on npmjs.com links the commit
  and the workflow run that built this version. The code is the same as in 1.0.2.

## 1.0.2 (2026-12-09)

The first release on npm. The GitHub tag v1.0.0 marks an earlier state of this work and was never published
to npm; everything since the start of the package is listed here.

- Updated: `RichText` keeps every heading at a valid level: a `headingOffset` that is NaN or infinite counts
  as 0 and a fraction is cut to its whole part (it wrote `<hNaN>` before).
- Updated: README follows the package standard (install, quick start, API reference, configuration, errors,
  runtime compatibility with what CI really tests, security, related packages, documentation, contributing).
- Updated: The license expression is `MIT OR LGPL-2.1-or-later OR GPL-2.0-or-later`, in that order everywhere.
  LICENSING.md explains the choice, the texts are in the root (LICENSE-*) and in LICENSES/ with REUSE.toml, so
  GitHub and npm both detect the licenses.
- Added: CONTRIBUTING.md, and the release workflow: a tag `v<version>` on main publishes the package to npm with
  provenance after the release gates (metadata, license, docs, npm pack contents, publint, Are the types wrong?).
- Added: `RichText` takes `links`, the field `links` of `RichText` in GraphQL (Exponential 6.0.15 and later): a link
  `resolveLink` does not resolve gets the address the server resolved with the reader's rights (`hrefFromLinks` of
  `@exponentialcms/richtext`), so URL-table, node and object links work without a resolver of yours.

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
