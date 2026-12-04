// Checks the built package as React Server Components see it: `@exponentialcms/react/server` loads under the
// react-server condition, and the client modules (context, hooks) carry the 'use client' directive in both builds.
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const probe = resolve(root, 'scripts/rsc-probe.mjs');
const run = spawnSync(process.execPath, ['--conditions=react-server', probe, 'server'], { cwd: root, encoding: 'utf8' });
process.stdout.write(run.stdout);
if (run.status !== 0) {
  process.stderr.write(run.stderr);
  console.error('FAIL: the server entry does not load under react-server');
  process.exit(1);
}
let failed = false;
for (const build of ['esm', 'cjs']) {
  for (const name of ['context', 'hooks']) {
    const text = await readFile(resolve(root, `dist/${build}/${name}.js`), 'utf8');
    const prologue = text.split('\n').slice(0, 3).join('\n');
    if (!/^(?:"use strict";\n)?'use client';/.test(prologue)) {
      console.error(`FAIL: dist/${build}/${name}.js does not start with 'use client'`);
      failed = true;
    }
  }
}
if (failed) process.exit(1);
console.log("PASS: context and hooks are marked 'use client' in the ESM and CJS builds");
