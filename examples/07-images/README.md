# 07: Images

**Shows:** `ExpImage`, `ExpImageProps`, `ImageValue`, `safeImageUrl`.

```bash
npm run build && npm run examples -- 07
```

Ask for the aliases you render: `image { alt variations(aliases: ["small", "medium", "large"]) { alias url width height } }`.

- The `alt` prop is the fallback when the server's `alt` is missing, `null` or empty; without it the image is
  decorative (`alt=""`).
- `width` and `height` are written only as positive integers; a `srcset` entry needs a positive integer width.
- `sizes` is written only with a `srcset`.
- Unsafe addresses (`javascript:`, `data:`, `//host`) are never rendered: the main alias renders nothing, a srcset
  entry is left out.
