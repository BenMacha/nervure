// Budgets: each icon stays tiny, and so does the whole set.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const pkg = new URL('../', import.meta.url);
const ICON = 1024; // bytes, one icon module as shipped
const CORE = 6 * 1024; // bytes gzipped, the renderer and the stylesheet
const ALL = 20 * 1024; // bytes gzipped, cdn/nervure-icons.min.js

const gz = (buf) => gzipSync(buf, { level: 9 }).length;
const dir = new URL('dist/icons/', pkg);
let biggest = ['', 0];
let fail = false;
for (const f of readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'index.js')) {
  const size = readFileSync(new URL(f, dir)).length;
  if (size > biggest[1]) biggest = [f, size];
  if (size > ICON) {
    console.error(`${f}: ${size} B, budget ${ICON} B`);
    fail = true;
  }
}
console.log(`largest icon module: ${biggest[0]} ${biggest[1]} B (budget ${ICON} B)`);
const core = ['core.js', 'render.js', 'styles.js']
  .map((f) => readFileSync(new URL(`dist/${f}`, pkg), 'utf8'))
  .join('\n');
const coreSize = gz(Buffer.from(core));
console.log(`core (renderer and styles): ${(coreSize / 1024).toFixed(1)} kB gzipped, budget ${CORE / 1024} kB`);
const all = gz(readFileSync(new URL('cdn/nervure-icons.min.js', pkg)));
console.log(`cdn/nervure-icons.min.js, every icon: ${(all / 1024).toFixed(1)} kB gzipped, budget ${ALL / 1024} kB`);
if (fail || coreSize > CORE || all > ALL) process.exit(1);
