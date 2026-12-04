// ExpImage: one alias with width and height, a srcset of others, lazy by default; unsafe addresses render nothing.
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { ExpImage, safeImageUrl, type ImageValue } from '@exponentialcms/react';
import { show } from '../_mock/site.js';

const image: ImageValue = {
  alt: 'The harbour at dawn',
  variations: [
    { alias: 'small', url: '/img/small.jpg', width: 300, height: 200 },
    { alias: 'medium', url: '/img/medium.jpg', width: 600, height: 400 },
    { alias: 'large', url: 'https://cdn.example.com/img/large.jpg', width: 1200, height: 800 },
    { alias: 'evil', url: 'javascript:alert(1)', width: 10, height: 10 },
  ],
};

const html = renderToStaticMarkup(
  <ExpImage image={image} alias="medium" srcSetAliases={['small', 'medium', 'large', 'evil']} sizes="(min-width: 800px) 50vw, 100vw" className="hero" />,
);
show(html);
assert.equal(
  html,
  '<img src="/img/medium.jpg" width="600" height="400" alt="The harbour at dawn" srcSet="/img/small.jpg 300w, /img/medium.jpg 600w, https://cdn.example.com/img/large.jpg 1200w" sizes="(min-width: 800px) 50vw, 100vw" class="hero" loading="lazy" decoding="async"/>',
);

// above the fold: eager
assert.match(renderToStaticMarkup(<ExpImage image={image} alias="large" loading="eager" />), /loading="eager"/);
// sizes only together with a srcset
assert.doesNotMatch(renderToStaticMarkup(<ExpImage image={image} alias="small" sizes="50vw" />), /sizes/);
// an alias that was not asked for, an unsafe one, no image at all: nothing
assert.equal(renderToStaticMarkup(<ExpImage image={image} alias="huge" />), '');
assert.equal(renderToStaticMarkup(<ExpImage image={image} alias="evil" />), '');
assert.equal(renderToStaticMarkup(<ExpImage image={null} alias="small" />), '');
// alt: the image's own wins; the prop is the fallback when the image has none (missing, null or empty)
assert.match(renderToStaticMarkup(<ExpImage image={{ variations: image.variations ?? [] }} alias="small" alt="Photo" />), /alt="Photo"/);
assert.match(renderToStaticMarkup(<ExpImage image={{ alt: '', variations: image.variations ?? [] }} alias="small" alt="Photo" />), /alt="Photo"/);
assert.match(renderToStaticMarkup(<ExpImage image={{ alt: '', variations: image.variations ?? [] }} alias="small" />), /alt=""/);

// sizes the server sent that are not positive integers are left out
const odd = renderToStaticMarkup(<ExpImage image={{ variations: [{ alias: 'x', url: '/x.jpg', width: 0, height: 12.5 }] }} alias="x" />);
assert.doesNotMatch(odd, /width=|height=/);

assert.equal(safeImageUrl(' JaVaScRiPt:alert(1)'), null);
assert.equal(safeImageUrl('//evil.example/a.jpg'), null);
assert.equal(safeImageUrl('https://cdn.example.com/a.jpg'), 'https://cdn.example.com/a.jpg');
