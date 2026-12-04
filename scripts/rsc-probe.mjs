// Loaded under the react-server condition (as React Server Components load modules): React there has no
// createContext, so a module that calls it at import time throws. The server entry must load and render elements.
const mode = process.argv[2];
if (mode === 'server') {
  const { RichText, ExpImage } = await import('@exponentialcms/react/server');
  const text = RichText({ xml: '<section><paragraph>Hello <strong>world</strong></paragraph></section>' });
  const image = ExpImage({ image: { variations: [{ alias: 'small', url: '/a.jpg', width: 10, height: 10 }] }, alias: 'small' });
  if (!text || !image) throw new Error('the server entry rendered nothing');
  console.log('PASS: @exponentialcms/react/server loads and renders under the react-server condition');
} else {
  await import('@exponentialcms/react');
  console.log('main entry loaded');
}
