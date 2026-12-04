# 09: Cache tags and the result

**Shows:** `QueryState.result`: the client's `ClientResult` with `cacheTags`, `schemaHash`, `requestId`, `rateLimit`.

```bash
npm run build && npm run examples -- 09
```

In a browser on another host, these headers are readable only when the site exposes them (CORS
`ExposedHeaders[]`); otherwise `cacheTags` is empty and `schemaHash`, `requestId` are `undefined`.
