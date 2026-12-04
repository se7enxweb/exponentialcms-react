# 05: Rich text

**Shows:** `RichText` with `xml` and with `document`, `headingOffset`, and how each stored element renders.

```bash
npm run build && npm run examples -- 05
```

Ask the query for the field's `xml` (`body { xml }`). `RichText` parses it with `@exponentialcms/richtext` and builds
React elements; it never inserts an HTML string. See [docs/richtext.md](../../docs/richtext.md) for the full element
table.
