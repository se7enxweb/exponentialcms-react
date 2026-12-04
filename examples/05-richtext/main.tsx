// RichText renders the stored XML as React elements: paragraphs, headings, lists, tables, literals, anchors.
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { parseRichText } from '@exponentialcms/richtext';
import { RichText } from '@exponentialcms/react';
import { show } from '../_mock/site.js';

const xml = `<?xml version="1.0" encoding="utf-8"?>
<section xmlns:custom="http://ez.no/namespaces/ezpublish3/custom/">
  <paragraph align="center">Centered <emphasize>text</emphasize>,<line>with a break</line></paragraph>
  <section>
    <header anchor_name="steps">Steps</header>
    <paragraph><ol><li><paragraph>Warm up</paragraph></li><li><paragraph>Stretch</paragraph></li></ol></paragraph>
    <paragraph><table custom:caption="Plan"><tr><th><paragraph>Day</paragraph></th><td><paragraph>Mon</paragraph></td></tr></table></paragraph>
    <paragraph><literal class="code">npm test</literal></paragraph>
  </section>
</section>`;

const html = renderToStaticMarkup(<RichText xml={xml} headingOffset={1} />);
show(html);
assert.match(html, /^<p class="text-center">Centered <em>text<\/em>,/);
assert.match(html, /<h2 id="steps">Steps<\/h2>/);
assert.match(html, /<ol><li><p>Warm up<\/p><\/li><li><p>Stretch<\/p><\/li><\/ol>/);
assert.match(html, /<table><caption>Plan<\/caption><tbody><tr><th><p>Day<\/p><\/th><td><p>Mon<\/p><\/td><\/tr><\/tbody><\/table>/);
assert.match(html, /<pre>npm test<\/pre>/);

// the same from a parsed tree (parse once, render many times)
const document = parseRichText(xml);
assert.equal(renderToStaticMarkup(<RichText document={document} headingOffset={1} />), html);

// headings stay within h1 to h6
assert.match(renderToStaticMarkup(<RichText xml='<section><section><header>Deep</header></section></section>' headingOffset={9} />), /<h6>Deep<\/h6>/);

// empty or missing XML renders nothing
assert.equal(renderToStaticMarkup(<RichText xml={null} />), '');

// text is text: markup in the stored text is escaped by React (a JS string here: JSX would decode the entities)
assert.equal(renderToStaticMarkup(<RichText xml={'<section><paragraph>&lt;script&gt;x&lt;/script&gt;</paragraph></section>'} />), '<p>&lt;script&gt;x&lt;/script&gt;</p>');
// an element the format does not know (even <script>) becomes a custom tag: a data-custom wrapper, never a real script
assert.equal(renderToStaticMarkup(<RichText xml={'<section><script>x</script></section>'} />), '<div data-custom="script"><p>x</p></div>');
