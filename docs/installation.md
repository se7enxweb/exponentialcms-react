# Installation

**What this is.** How to add `@exponentialcms/react` and its peers with each package manager, which versions work,
and how the package is built. **When to use it.** Setting up a project.

Quick example:

```bash
npm install @exponentialcms/react @exponentialcms/client @exponentialcms/richtext
```

## Package managers

| Tool | Command |
|---|---|
| npm | `npm install @exponentialcms/react @exponentialcms/client @exponentialcms/richtext` |
| pnpm | `pnpm add @exponentialcms/react @exponentialcms/client @exponentialcms/richtext` |
| Yarn | `yarn add @exponentialcms/react @exponentialcms/client @exponentialcms/richtext` |
| Bun | `bun add @exponentialcms/react @exponentialcms/client @exponentialcms/richtext` |
| Deno | `deno add npm:@exponentialcms/react npm:@exponentialcms/client npm:@exponentialcms/richtext` |

React itself (`react`, and `react-dom` for the web) comes from your app.

### Before the first npm release

Until 1.0.0 is on the npm registry, install from GitHub. Each package builds itself on install (`prepare`):

```bash
npm install github:se7enxweb/exponentialcms-react github:se7enxweb/exponentialcms-client github:se7enxweb/exponentialcms-richtext
```

Pin commits for reproducible builds: `github:se7enxweb/exponentialcms-react#<commit>`.

## Peer dependencies

| Peer | Range | Why a peer |
|---|---|---|
| `react` | `>=18` | hooks and context must use your app's single React |
| `@exponentialcms/client` | `^1.0.0` | the provider holds your client; one copy keeps `instanceof` checks of errors working |
| `@exponentialcms/richtext` | `^1.0.0` | `RichText` parses with it; you may pass a parsed `document` |

npm 7 and later, pnpm and Bun install missing peers or warn; Yarn warns. Install them explicitly.

## Compatibility

| | Version | Tested in CI |
|---|---|---|
| React | 19 | yes (unit tests and examples, `react-dom/server` and `react-dom/client` on happy-dom) |
| React | 18 | no; the package uses only `createContext`, `useContext`, `useState`, `useEffect`, `useCallback`, `createElement`, `Fragment`, which React 18 has |
| Node.js (SSR, tests) | 20, 22, 24 | yes |
| Browsers | current Chrome, Edge, Firefox, Safari | no (standard APIs only) |
| React Native | current | no; `RichText` and `ExpImage` render DOM elements (`p`, `img`), so only `ExponentialProvider`, `useExponentialClient` and `useQuery` are useful there |
| TypeScript | 5.x | yes |

## Module formats

ESM (`dist/esm`) and CommonJS (`dist/cjs`), both with types. `sideEffects: false`: a bundle that imports only
`useQuery` leaves out `RichText`. The components are written with `createElement`, so the package needs no JSX
transform of its own; your app's JSX settings do not matter to it.

## TypeScript

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true
  }
}
```

`@types/react` 18 or 19 must be installed for the component types (`ReactNode`).
