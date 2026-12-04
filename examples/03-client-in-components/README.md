# 03: The client in components

**Shows:** `useExponentialClient` for mutations, `persisted()` or `subscribe()`; the error without a provider; nested
providers.

```bash
npm run build && npm run examples -- 03
```

- Hooks cover reading. For a mutation on a click, take the client and call it.
- The editor's client here signs in with a key **only because this is a demo**. In a browser, sign editors in with
  their own OAuth token (`bearerToken`); never ship a personal key.
- A nested provider overrides the client for its subtree.
