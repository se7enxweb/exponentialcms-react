# 01: Provider and query

**Shows:** `ExponentialProvider`, `useQuery` with `loading` and `data`.

```bash
npm run build && npm run examples -- 01
```

- The provider holds one client for the whole tree.
- `useQuery` starts its request in an effect: the first render shows `loading`, the next one the data.
- The example renders into the DOM of happy-dom with `react-dom/client`, as a browser would. In your app, render
  with `createRoot(document.getElementById('root')!)` and drop `fetch: site.fetch` to ask a real site.
