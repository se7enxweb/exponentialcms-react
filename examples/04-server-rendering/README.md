# 04: Server rendering

**Shows:** the server-side pattern (query with the client, render `RichText` and `ExpImage` with
`react-dom/server`, tag the answer for a CDN), and what `useQuery` does on the server.

```bash
npm run build && npm run examples -- 04
```

- `RichText` and `ExpImage` are pure: they render the same on the server and in the browser.
- `useQuery` runs in an effect, and effects never run during server rendering. It renders `loading: true` there and
  sends nothing. Fetch on the server with the client (a loader, a server component, `getServerSideProps`) and pass
  the data down.
- `cdnCacheTagHeaders` (from `@exponentialcms/client`) puts the query's cache tags on the page for the CDN.
