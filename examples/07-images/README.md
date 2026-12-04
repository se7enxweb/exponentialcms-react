# 07: Images

**Shows:** `ExpImage`, `ExpImageProps`, `ImageValue`, `safeImageUrl`.

```bash
npm run build && npm run examples -- 07
```

Ask for the aliases you render: `image { alt variations(aliases: ["small", "medium", "large"]) { alias url width height } }`.

- An empty `alt` from the server (`''`) counts as "decorative" and wins over the `alt` prop; only a missing or `null`
  alt falls back to the prop.
- `sizes` is written only with a `srcset`.
- Unsafe addresses (`javascript:`, `data:`, `//host`) are never rendered: the main alias renders nothing, a srcset
  entry is left out.
