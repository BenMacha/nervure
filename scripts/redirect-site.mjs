// The old address (nervure.benmacha.tn) only redirects: every page of the built site becomes a small page that sends
// the reader to the same path on the new address, with a canonical link so search engines move the ranking too.
//   node scripts/redirect-site.mjs <built site> <output> <new origin> [old domain for CNAME]
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const [from, to, origin, domain] = process.argv.slice(2);
if (!from || !to || !origin) {
  console.error('usage: redirect-site.mjs <built site> <output> <new origin> [old domain]');
  process.exit(2);
}
const base = origin.replace(/\/$/, '');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page(path) {
  const target = escape(base + path);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>nervure has moved</title>
<link rel="canonical" href="${target}"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace(${JSON.stringify(base + path)} + location.search + location.hash)</script></head>
<body><p>nervure has moved to <a href="${target}">${target}</a>.</p></body></html>
`;
}

let count = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) {
      walk(file);
      continue;
    }
    if (!name.endsWith('.html')) continue;
    let path = '/' + relative(from, file).split('\\').join('/');
    path = path.replace(/index\.html$/, '').replace(/\.html$/, '');
    if (path === '/404') path = '/';
    const out = join(to, relative(from, file));
    mkdirSync(join(out, '..'), { recursive: true });
    writeFileSync(out, page(path));
    count++;
  }
}
mkdirSync(to, { recursive: true });
walk(from);
writeFileSync(join(to, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
if (domain) writeFileSync(join(to, 'CNAME'), domain + '\n');
console.log(`${count} redirect pages to ${base}`);
