# Maintainer guide

**What this is.** How `@exponentialcms/react` is built, tested and released, and how to extend it. **When to use it.**
Before a pull request or a release.

Quick example, the full local check:

```bash
npm ci
npm run lint && npm run typecheck && npm test && npm run build && npm run docs:check && npm run examples && npm pack --dry-run
```

## Architecture

```text
src/
  index.ts     the public API
  context.ts   ExponentialProvider, useExponentialClient (React context holding the client)
  hooks.ts     useQuery (state, effect, abort, refetch)
  richtext.ts  RichText: the tree of @exponentialcms/richtext to React elements
  image.ts     ExpImage, safeImageUrl
test/          node:test, react-dom/server and react-dom/client on happy-dom
examples/      runnable examples (.tsx); _mock/ holds the mock site and the DOM helper
scripts/       build, tests, docs and examples tooling, the live smoke test
```

Rules: no JSX in `src/` (components use `createElement`, so the package needs no JSX transform); no runtime
dependency besides the peers; no state outside React; nothing that touches `window` at import time (SSR).

## Scripts

| Script | Does |
|---|---|
| `npm run build` | ESM and CommonJS builds into `dist/` |
| `npm test` | compiles `test/` and runs it with `node --test` |
| `npm run docs:api` | regenerates `docs/api-reference.md` from TSDoc |
| `npm run docs:check` | fails on a stale API reference or an export without a ```` ```ts ```` / ```` ```tsx ```` example, then type-checks every code block of the README, docs and example READMEs against the built package |
| `npm run examples` | compiles `examples/**/*.tsx` and runs each against the mock |

Run builds niced on shared hosts.

## CI

`ci.yml` runs lint, typecheck, tests, build, docs check, examples and `npm pack --dry-run` on Node 20, 22 and 24.
`live.yml` (maintained separately) runs a daily smoke test against a live Exponential 6 site.

## Adding things

- **A prop of `RichText` or `ExpImage`**: add it to the props interface with TSDoc stating the default, use it,
  test it with `renderToStaticMarkup`, add it to [configuration.md](configuration.md) and the deep dive.
- **A new rich text element**: it is parsed by `@exponentialcms/richtext`; add the tree node there first, then a
  `case` in `blocks()` or `inline()` here (TypeScript's exhaustive `switch` shows where), a test, and a row in the
  element table of [richtext.md](richtext.md).
- **A datatype or field**: nothing here; datatypes are in `@exponentialcms/datatypes`, generated types in
  `@exponentialcms/codegen`. A component for a new structured field type (like `ExpImage` for images) follows
  `image.ts`.
- **A hook**: keep the `useQuery` contract (abort on change, never update after abort, no throw during render).

## Regenerating from the schema

This package has no generated code. Apps regenerate their query types with `@exponentialcms/codegen` when
`result.schemaHash` changes.

## Release checklist

A published version is permanent: never re-publish, move or delete a tag; fix forward.

1. Pick the version by [upgrading.md](upgrading.md); check existing tags (`git tag -l 'v*' --sort=version:refname`).
2. Bump `version` and the `CHANGELOG.md` heading in one commit; peers' ranges must match released versions.
3. Full check on a clean checkout; CI green.
4. `npm pack` and inspect.
5. A maintainer tags, publishes and writes the GitHub release.
