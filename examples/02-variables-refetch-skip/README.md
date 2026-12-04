# 02: Variables, refetch and skip

**Shows:** `useQuery` with changing variables, `QueryOptions.skip`, `QueryState.refetch`, and how `data` behaves while
the next answer loads.

```bash
npm run build && npm run examples -- 02
```

| Situation | What `useQuery` does |
|---|---|
| variables change (by their JSON) | aborts the running request, starts a new one, keeps the old `data` with `loading: true` |
| a new but equal variables object | nothing: no new request |
| `skip: true` | no request; `loading: false`; the last `data` stays |
| `refetch()` | the same query and variables again |
| the component unmounts | the running request is aborted |
