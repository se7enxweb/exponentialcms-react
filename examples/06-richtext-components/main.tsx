// Your site's parts of a rich text: link addresses, your router's link, embedded objects, custom tags.
import assert from 'node:assert/strict';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RichText, type RichTextComponents } from '@exponentialcms/react';
import { show } from '../_mock/site.js';

const xml = `<section>
  <paragraph>
    <link node_id="60">About</link>, <link href="https://example.org/" target="_blank" title="Partner">partner</link>,
    <link href="javascript:alert(1)">bad</link>, <link url_id="7" anchor_name="top">top</link>
    <embed object_id="5" view="embed" size="medium" />
    <custom name="highlight">important</custom>
  </paragraph>
  <custom name="factbox"><paragraph>A fact.</paragraph></custom>
</section>`;

function RouterLink({ href, children }: { href: string; children?: ReactNode }) {
  return <a href={href} data-router="">{children}</a>;
}

const components: RichTextComponents = {
  resolveLink: (l) => (l.nodeId ? `/node/${l.nodeId}` : l.urlId ? null : undefined),
  link: ({ href, target, title, children }) =>
    href.startsWith('/') ? <RouterLink href={href}>{children}</RouterLink> : <a href={href} target={target} title={title} rel="noopener noreferrer">{children}</a>,
  embed: (e, inline) => <figure data-object={e.objectId} data-inline={String(inline)} />,
  custom: (name, _attributes, children, inline) => (inline ? <mark data-tag={name}>{children}</mark> : <aside data-tag={name}>{children}</aside>),
};

const html = renderToStaticMarkup(<RichText xml={xml} {...components} />);
show(html);
assert.match(html, /<a href="\/node\/60" data-router="">About<\/a>/);
assert.match(html, /<a href="https:\/\/example.org\/" target="_blank" title="Partner" rel="noopener noreferrer">partner<\/a>/);
assert.doesNotMatch(html, /javascript/);
assert.match(html, /\s+bad, top\s/); // bad: unsafe address dropped; top: resolveLink returned null, plain text
assert.match(html, /<figure data-object="5" data-inline="false"><\/figure>/);
assert.match(html, /<mark data-tag="highlight">important<\/mark>/);
assert.match(html, /<aside data-tag="factbox"><p>A fact.<\/p><\/aside>/);

// the defaults: <a> with rel for _blank, no embeds, data-custom wrappers
const plain = renderToStaticMarkup(<RichText xml={xml} />);
assert.match(plain, /<a href="https:\/\/example.org\/" target="_blank" rel="noopener noreferrer" title="Partner">partner<\/a>/);
assert.doesNotMatch(plain, /figure/);
assert.match(plain, /<div data-custom="factbox">/);
assert.match(plain, /<span data-custom="highlight">important<\/span>/);
