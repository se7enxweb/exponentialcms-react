// The CommonJS build loads through require() for every entry (".", "./server").
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
for (const spec of ['@exponentialcms/react', '@exponentialcms/react/server']) {
  const mod = require(spec);
  if (typeof mod.RichText !== 'function') {
    console.error(`FAIL: require('${spec}') has no RichText`);
    process.exit(1);
  }
}
console.log('PASS: the CommonJS build loads through require() for . and ./server');
