# 06: Rich text components

**Shows:** `RichTextComponents`: `resolveLink`, `link`, `embed`, `custom`; the defaults; unsafe addresses.

```bash
npm run build && npm run examples -- 06
```

| Option | Return | Effect |
|---|---|---|
| `resolveLink(attributes)` | a string | that address (then checked by `safeHref`) |
| | `undefined` | the link's own `href` |
| | `null` | no link: the text alone |
| `link(props)` | an element | replaces the default `<a>`; `props.target` is `_blank` or absent |
| `embed(attributes, inline)` | an element | default: nothing |
| `custom(name, attributes, children, inline)` | an element | default: `<span data-custom>` inline, `<div data-custom>` as a block |
