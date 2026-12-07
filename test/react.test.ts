import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement, act, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createClient, type FetchLike } from '@exponentialcms/client';
import { ExpImage, ExponentialProvider, RichText, useExponentialClient, useQuery } from '../src/index.js';

const xml = '<?xml version="1.0"?><section><paragraph>A <strong>b</strong> <link node_id="60">node</link> <link href="javascript:x()">bad</link> <link href="https://e.example/" target="_blank">ext</link></paragraph><section><header>T</header><paragraph><embed object_id="5" /></paragraph><paragraph><custom name="factbox">f</custom></paragraph></section></section>';

test('RichText renders React elements, links through the resolver, no unsafe address', () => {
  const html = renderToStaticMarkup(
    createElement(RichText, {
      xml,
      headingOffset: 1,
      resolveLink: (l) => (l.nodeId ? `/node/${l.nodeId}` : undefined),
      embed: (e) => createElement('figure', { 'data-id': e.objectId }),
    }),
  );
  assert.equal(
    html,
    '<p>A <strong>b</strong> <a href="/node/60">node</a> bad <a href="https://e.example/" target="_blank" rel="noopener noreferrer">ext</a></p>' +
      '<h2>T</h2><figure data-id="5"></figure><p><span data-custom="factbox">f</span></p>',
  );
});

test('a link component of yours', () => {
  const html = renderToStaticMarkup(
    createElement(RichText, { xml: '<section><paragraph><link href="/a">x</link></paragraph></section>', link: (p) => createElement('a', { href: p.href, 'data-router': '1' }, p.children) }),
  );
  assert.equal(html, '<p><a href="/a" data-router="1">x</a></p>');
});

test('ExpImage picks the alias and a srcset', () => {
  const image = {
    alt: 'Harbour',
    variations: [
      { alias: 'small', url: '/s.jpg', width: 300, height: 200 },
      { alias: 'large', url: '/l.jpg', width: 1200, height: 800 },
    ],
  };
  assert.equal(
    renderToStaticMarkup(createElement(ExpImage, { image, alias: 'small', srcSetAliases: ['small', 'large'], sizes: '100vw' })),
    '<img src="/s.jpg" width="300" height="200" alt="Harbour" srcSet="/s.jpg 300w, /l.jpg 1200w" sizes="100vw" loading="lazy" decoding="async"/>',
  );
  assert.equal(renderToStaticMarkup(createElement(ExpImage, { image, alias: 'missing' })), '');
});

test('the hooks need a provider', () => {
  function Bare(): ReactNode {
    useExponentialClient();
    return null;
  }
  assert.throws(() => renderToStaticMarkup(createElement(Bare)), /ExponentialProvider/);
});

test('useQuery loads and follows its variables', async () => {
  const calls: string[] = [];
  const fetch: FetchLike = async (_url, init) => {
    const body = JSON.parse(String(init.body)) as { variables: { id: number } };
    calls.push(String(body.variables.id));
    return new Response(JSON.stringify({ data: { node: { name: `n${body.variables.id}` } } }), { headers: { 'X-Exponential-Cache-Tags': 'ez-all c1' } });
  };
  const client = createClient({ url: 'https://example.com', fetch });
  const seen: string[] = [];
  function Node(props: { id: number }): ReactNode {
    const { data, loading, result } = useQuery<{ node: { name: string } }, { id: number }>('query ($id: Int) { node(id: $id) { name } }', { id: props.id });
    seen.push(loading ? 'loading' : `${data?.node.name ?? ''} ${result?.cacheTags.join(',') ?? ''}`);
    return null;
  }
  const tree = (id: number) => createElement(ExponentialProvider, { client }, createElement(Node, { id }));
  const root = await createTestRoot();
  await act(async () => root.render(tree(1)));
  await act(async () => root.render(tree(2)));
  await act(async () => root.unmount());
  assert.deepEqual(calls, ['1', '2']);
  assert.ok(seen.includes('n1 ez-all,c1'));
  assert.equal(seen[seen.length - 1], 'n2 ez-all,c1');
});

test('useQuery devtoolsLabel goes to the request as meta.component, never to the server; no label, no meta', async () => {
  const bodies: string[] = [];
  const fetch: FetchLike = async (url, init) => {
    bodies.push(`${url} ${JSON.stringify(init.headers)} ${String(init.body)}`);
    return new Response(JSON.stringify({ data: { a: 1 } }));
  };
  const client = createClient({ url: 'https://example.com', fetch });
  const metas: unknown[] = [];
  const execute = client.execute.bind(client);
  client.execute = ((document, variables, options) => {
    metas.push((options as { meta?: unknown } | undefined)?.meta);
    return execute(document, variables, options);
  }) as typeof client.execute;
  function Labeled(props: { label?: string }): ReactNode {
    useQuery('{ a }', undefined, props.label === undefined ? {} : { devtoolsLabel: props.label });
    return null;
  }
  const root = await createTestRoot();
  await act(async () => root.render(createElement(ExponentialProvider, { client }, createElement(Labeled, { label: 'ArticleList' }))));
  await act(async () => root.render(createElement(ExponentialProvider, { client }, createElement(Labeled, {}))));
  await act(async () => root.unmount());
  assert.deepEqual(metas, [{ component: 'ArticleList' }, undefined], 'a changed label runs the query again');
  assert.equal(bodies.some((b) => b.includes('ArticleList')), false);
});

/** A root of react-dom on the DOM of happy-dom (effects run only with a client root). */
async function createTestRoot(): Promise<{ render(node: ReactNode): void; unmount(): void }> {
  const { GlobalRegistrator } = await import('@happy-dom/global-registrator');
  if (!GlobalRegistrator.isRegistered) {
    GlobalRegistrator.register();
  }
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const { createRoot } = await import('react-dom/client');
  const root = createRoot(document.createElement('div'));
  return { render: (node) => root.render(node), unmount: () => root.unmount() };
}

test('review fixes: unsafe image addresses and alignments are left out', async () => {
  const { safeImageUrl } = await import('../src/index.js');
  assert.equal(safeImageUrl('javascript:alert(1)'), null);
  assert.equal(safeImageUrl('/var/storage/a.jpg'), '/var/storage/a.jpg');
  const image = { variations: [{ alias: 'a', url: 'javascript:x()', width: 1, height: 1 }, { alias: 'b', url: '/b.jpg', width: 2, height: 2 }, { alias: 'c', url: 'x.jpg 9w, javascript:y()', width: 3, height: 3 }] };
  assert.equal(renderToStaticMarkup(createElement(ExpImage, { image, alias: 'a' })), '');
  assert.doesNotMatch(renderToStaticMarkup(createElement(ExpImage, { image, alias: 'b', srcSetAliases: ['a', 'b', 'c'] })), /javascript/);
  assert.equal(renderToStaticMarkup(createElement(RichText, { xml: '<section><paragraph align="x&quot; y">t</paragraph></section>' })), '<p>t</p>');
});

test('RichText accepts undefined xml and renders nothing, like null', () => {
  // the shape a query answer has when the field is missing: data?.node?.body?.xml
  const answer = JSON.parse('{"node":null}') as { node: { body: { xml: string | null } | null } | null };
  assert.equal(renderToStaticMarkup(createElement(RichText, { xml: answer.node?.body?.xml })), '');
  assert.equal(renderToStaticMarkup(createElement(RichText, { xml: null })), '');
});

test('ExpImage writes width and height only as positive integers, and srcset widths likewise', () => {
  const image = {
    alt: 'Harbour',
    variations: [
      { alias: 'a', url: '/a.jpg', width: 0, height: -5 },
      { alias: 'b', url: '/b.jpg', width: 300.5, height: Number.NaN },
      { alias: 'c', url: '/c.jpg', width: 600, height: 400 },
    ],
  };
  const a = renderToStaticMarkup(createElement(ExpImage, { image, alias: 'a' }));
  assert.doesNotMatch(a, /width=|height=/);
  const b = renderToStaticMarkup(createElement(ExpImage, { image, alias: 'b' }));
  assert.doesNotMatch(b, /width=|height=/);
  const c = renderToStaticMarkup(createElement(ExpImage, { image, alias: 'c', srcSetAliases: ['a', 'b', 'c'] }));
  assert.match(c, /width="600"/);
  assert.match(c, /height="400"/);
  assert.match(c, /srcSet="\/c.jpg 600w"/);
});

test('ExpImage falls back to the alt prop when the server alt is empty or missing', () => {
  const variations = [{ alias: 'a', url: '/a.jpg', width: 10, height: 10 }];
  assert.match(renderToStaticMarkup(createElement(ExpImage, { image: { alt: '', variations }, alias: 'a', alt: 'Photo' })), /alt="Photo"/);
  assert.match(renderToStaticMarkup(createElement(ExpImage, { image: { alt: null, variations }, alias: 'a', alt: 'Photo' })), /alt="Photo"/);
  assert.match(renderToStaticMarkup(createElement(ExpImage, { image: { alt: 'Harbour', variations }, alias: 'a', alt: 'Photo' })), /alt="Harbour"/);
  assert.match(renderToStaticMarkup(createElement(ExpImage, { image: { variations }, alias: 'a' })), /alt=""/);
});

test('the server entry renders without a provider', async () => {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { createElement } = await import('react');
  const server = await import('../src/server.js');
  const html = renderToStaticMarkup(createElement(server.RichText, { xml: '<section><paragraph>Hi <strong>there</strong></paragraph></section>' }));
  assert.match(html, /<strong>there<\/strong>/);
  assert.equal(server.safeImageUrl('javascript:alert(1)'), null);
});

test('RichText takes link addresses from the links of the GraphQL answer when no resolveLink gives one', () => {
  const body = '<section><paragraph><link url_id="12">site</link> <link node_id="60" anchor_name="team">team</link> <link node_id="77">secret</link> <link object_id="9">bad</link></paragraph></section>';
  const links = [
    { urlId: 12, url: 'https://exponential.earth/', href: 'https://exponential.earth/', anchor: null },
    { nodeId: 60, objectId: 59, href: 'https://example.com/news#team', anchor: 'team' },
    { nodeId: 77, href: null },
    { objectId: 9, href: 'javascript:alert(1)' },
  ];
  assert.equal(
    renderToStaticMarkup(createElement(RichText, { xml: body, links })),
    '<p><a href="https://exponential.earth/">site</a> <a href="https://example.com/news#team">team</a> secret bad</p>',
  );
  assert.equal(
    renderToStaticMarkup(createElement(RichText, { xml: body, links, resolveLink: (l) => (l.nodeId === 60 ? '/news' : undefined) })),
    '<p><a href="https://exponential.earth/">site</a> <a href="/news#team">team</a> secret bad</p>',
    'resolveLink wins, undefined falls back to links',
  );
  assert.equal(renderToStaticMarkup(createElement(RichText, { xml: body })), '<p>site team secret bad</p>', 'no links, no resolver: text only');
});

test('RichText: a headingOffset that is not a whole finite number never makes an invalid heading', () => {
  for (const [headingOffset, tag] of [[Number.NaN, 'h1'], [Number.POSITIVE_INFINITY, 'h1'], [1.7, 'h2'], [9, 'h6'], [-9, 'h1']] as const) {
    const html = renderToStaticMarkup(createElement(RichText, { xml: '<section><section><header>T</header></section></section>', headingOffset }));
    assert.equal(html, `<${tag}>T</${tag}>`, String(headingOffset));
  }
});
