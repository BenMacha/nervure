// After tsc: the one-file CDN build and the static SVG files (svg/, svg/duo/ and svg/color/).
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const pkg = new URL('../', import.meta.url);
await build({
  entryPoints: [new URL('src/cdn.ts', pkg).pathname],
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  banner: { js: '/*! @nervure/icons | MIT | https://nervurejs.github.io/icons */' },
  outfile: new URL('cdn/nervure-icons.min.js', pkg).pathname,
  logLevel: 'warning',
});

const { icons, iconTree, toMarkup } = await import(new URL('dist/index.js', pkg).href);
for (const [dir, variant] of [
  ['svg', 'mono'],
  ['svg/duo', 'duo'],
  ['svg/color', 'color'],
]) {
  const out = new URL(`${dir}/`, pkg);
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(out)) if (f.endsWith('.svg')) rmSync(new URL(f, out));
  for (const [name, def] of Object.entries(icons))
    writeFileSync(new URL(`${name}.svg`, out), `${toMarkup(iconTree(def, { variant }, { fixed: true }))}\n`);
}
console.log(`cdn/nervure-icons.min.js, ${Object.keys(icons).length} files in svg/, svg/duo/ and svg/color/`);
