# @exponentialcms/react

[![CI](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/ci.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/ci.yml) [![Live integration](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/live.yml/badge.svg)](https://github.com/se7enxweb/exponentialcms-react/actions/workflows/live.yml)

React bindings for [Exponential](https://github.com/se7enxweb/exponential): a provider for the client, a query hook,
a rich text renderer that builds React elements (no HTML strings), and an image component for image aliases.

> Status: 1.0.0, not published yet. Peers: `react` 18 or later, `@exponentialcms/client`, `@exponentialcms/richtext`.

```tsx
import { createClient } from '@exponentialcms/client';
import { ExponentialProvider, useQuery, RichText, ExpImage } from '@exponentialcms/react';

const client = createClient({ url: 'https://www.example.com', siteaccess: 'site' });

function Article({ alias }: { alias: string }) {
  const { data, loading, error } = useQuery<{ node: Article | null }>(
    `query ($alias: String) { node(urlAlias: $alias) { name ... on ng_article {
        image { alt variations(aliases: ["small", "large"]) { alias url width height } }
        body { xml } } } }`,
    { alias },
  );
  if (loading) return <p>Loading</p>;
  if (error || !data?.node) return <p>Not found</p>;
  return (
    <article>
      <h1>{data.node.name}</h1>
      <ExpImage image={data.node.image} alias="small" srcSetAliases={['small', 'large']} sizes="100vw" />
      <RichText xml={data.node.body.xml} headingOffset={1}
                resolveLink={(l) => (l.nodeId ? `/node/${l.nodeId}` : undefined)}
                embed={(e) => <EmbeddedObject id={e.objectId} />} />
    </article>
  );
}

export default () => <ExponentialProvider client={client}><Article alias="about" /></ExponentialProvider>;
```

- `useQuery(document, variables, { skip })` runs in the browser: `data`, `result` (cache tags, schema hash, request
  id), `error`, `loading`, `refetch()`. A change of the variables aborts the old request. On the server (React
  Server Components, Next.js), call the client directly instead.
- `<RichText xml | document>` renders the stored rich text with React elements; `resolveLink`, `link` (your router's
  link), `embed` and `custom` render what belongs to your site; unsafe addresses are dropped.
- `<ExpImage image alias srcSetAliases sizes>` renders one alias with width and height, and a srcset of others.

## License

GNU General Public License v2.0 or (at your option) any later version. Copyright (C) Exponential Foundation and 7x.
