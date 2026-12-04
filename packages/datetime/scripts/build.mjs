// After tsc: the one-file CDN build and the stylesheet as a file (dist/style.css).
import { writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const pkg = new URL('../', import.meta.url);
await build({
  entryPoints: [new URL('src/cdn.ts', pkg).pathname],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  banner: { js: '/*! @nervure/datetime | MIT | https://nervurejs.github.io/datetime */' },
  outfile: new URL('cdn/nervure-datetime.min.js', pkg).pathname,
  logLevel: 'warning',
});
const { pickerCss } = await import(new URL('dist/styles.js', pkg).href);
writeFileSync(new URL('dist/style.css', pkg), `${pickerCss.trim()}\n`);
console.log('cdn/nervure-datetime.min.js, dist/style.css');
