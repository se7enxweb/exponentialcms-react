# 08: Errors

**Shows:** `QueryState.error` with the client's error classes.

```bash
npm run build && npm run examples -- 08
```

`useQuery` never throws: a failure is in `error` (an `ExponentialError` subclass, or a plain `Error` for anything
else), with `loading: false`. Decide by `instanceof` and `kind`, and by `codes` for GraphQL errors; never by the
message. Queries are retried by the client before an error reaches the hook (the example turns retries off). See
[docs/errors-and-retries.md](../../docs/errors-and-retries.md).
