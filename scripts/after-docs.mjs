// After the site is built: splits the sitemap by section and enriches it, and writes llms-full.txt.
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const dist = 'docs/.vitepress/dist';
const url = 'https://nervurejs.github.io';
const sitemap = readFileSync(`${dist}/sitemap.xml`, 'utf8');

// The static SVG of each icon, linked from the sitemap of the icons
cpSync('packages/icons/svg', `${dist}/icons/svg`, {
  recursive: true,
  filter: (f) => !/\/(duo|color)$/.test(f),
});

/** Each page of VitePress's sitemap, once (two charts of the catalog can share a path), with its date (from git). */
const pages = [
  ...new Map(
    [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, u]) => {
      const loc = /<loc>([^<]*)<\/loc>/.exec(u)[1];
      return [loc, { loc, lastmod: /<lastmod>([^<]*)<\/lastmod>/.exec(u)?.[1] }];
    }),
  ).values(),
];
const unescape = (t) =>
  t
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const xml = (t) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
/** The Open Graph tags of a built page. */
const og = (path) => {
  const file = [`${dist}/${path}.html`, `${dist}/${path}/index.html`, `${dist}/${path}index.html`].find((f) =>
    existsSync(f),
  );
  const html = file ? readFileSync(file, 'utf8') : '';
  const meta = (name) =>
    unescape(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`).exec(html)?.[1] ?? '');
  return { title: meta('og:title'), description: meta('og:description'), image: meta('og:image') };
};
/** Section, priority and how often a page changes, by its path. */
const sections = [
  ['charts', /^charts\//, (p) => (p === 'charts/' ? [0.9, 'weekly'] : [0.8, 'monthly'])],
  ['dashboards', /^dashboards\//, (p) => (p === 'dashboards/' ? [0.8, 'monthly'] : [0.7, 'monthly'])],
  ['icons', /^icons\//, (p) => (p === 'icons/' ? [0.8, 'weekly'] : [0.6, 'monthly'])],
  ['maps', /^maps\//, (p) => (p === 'maps/' ? [0.8, 'monthly'] : [0.6, 'monthly'])],
  ['guide', /^guide\//, () => [0.7, 'monthly']],
  ['compare', /^compare\//, () => [0.6, 'monthly']],
  ['ai', /^ai\//, () => [0.7, 'monthly']],
  [
    'pages',
    /^/,
    (p) => (p === '' ? [1, 'weekly'] : p === 'changelog' || p === 'roadmap' ? [0.5, 'weekly'] : [0.5, 'monthly']),
  ],
];
const files = new Map(sections.map(([name]) => [name, []]));
for (const page of pages) {
  const path = page.loc.slice(url.length + 1);
  const [name, , rank] = sections.find(([, test]) => test.test(path));
  const [priority, changefreq] = rank(path);
  const o = og(path);
  const images = [];
  if (o.image) images.push({ loc: o.image, title: o.title, caption: o.description });
  const icon = /^icons\/([a-z0-9-]+)$/.exec(path)?.[1];
  if (icon && existsSync(`packages/icons/svg/${icon}.svg`))
    images.push({ loc: `${url}/icons/svg/${icon}.svg`, title: `${icon}, animated SVG icon`, caption: o.description });
  files.get(name).push(
    `<url><loc>${xml(page.loc)}</loc>${page.lastmod ? `<lastmod>${page.lastmod}</lastmod>` : ''}<changefreq>${changefreq}</changefreq><priority>${priority.toFixed(1)}</priority><xhtml:link rel="alternate" hreflang="en" href="${xml(page.loc)}"/><xhtml:link rel="alternate" hreflang="x-default" href="${xml(page.loc)}"/>${images
      .map(
        // image:caption before image:title, as in the schema
        (i) =>
          `<image:image><image:loc>${xml(i.loc)}</image:loc>${i.caption ? `<image:caption>${xml(i.caption)}</image:caption>` : ''}${i.title ? `<image:title>${xml(i.title)}</image:title>` : ''}</image:image>`,
      )
      .join('')}</url>`,
  );
  page.section = name;
}
const head = '<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n';
const latest = (name) =>
  pages
    .filter((p) => p.section === name && p.lastmod)
    .map((p) => p.lastmod)
    .sort()
    .at(-1);
for (const [name, urls] of files)
  writeFileSync(
    `${dist}/sitemap-${name}.xml`,
    `${head}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`,
  );
// sitemap.xml becomes the index of the sections
writeFileSync(
  `${dist}/sitemap.xml`,
  `${head}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...files.keys()]
    .map((name) => {
      const date = latest(name);
      return `<sitemap><loc>${url}/sitemap-${name}.xml</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</sitemap>`;
    })
    .join('\n')}\n</sitemapindex>\n`,
);
const bundle = await build({
  entryPoints: ['docs/.vitepress/data/catalog.ts'],
  bundle: true,
  format: 'esm',
  write: false,
});
const { groups } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`
);
const guides = readdirSync('docs/guide')
  .filter((f) => f.endsWith('.md'))
  .map((f) =>
    readFileSync(`docs/guide/${f}`, 'utf8')
      .replace(/^---[\s\S]*?---\n/, '')
      .replace(/<ClientOnly>[\s\S]*?<\/ClientOnly>\n?/g, ''),
  );
// The icons guide goes with the chart guides
guides.push(
  readFileSync('docs/icons/guide.md', 'utf8')
    .replace(/^---[\s\S]*?---\n/, '')
    .replace(/<script setup>[\s\S]*?<\/script>\n?/g, '')
    .replace(/\{\{ count \}\}/g, String(readdirSync('packages/icons/svg').filter((f) => f.endsWith('.svg')).length)),
);
// Every icon, with its page
const iconsBundle = await build({
  entryPoints: ['packages/icons/src/index.ts'],
  bundle: true,
  format: 'esm',
  write: false,
});
const iconLib = await import(
  `data:text/javascript;base64,${Buffer.from(iconsBundle.outputFiles[0].contents).toString('base64')}`
);
const iconList = iconLib.categories
  .map((f) => {
    const list = Object.values(iconLib.icons).filter((i) => i.category === f.id);
    return `## Icons: ${f.name}\n\n${list.map((i) => `- [${i.name}](${url}/icons/${i.name}): ${i.tags.join(', ')}; motion ${i.motion}, ${iconLib.timing(i).duration} ms`).join('\n')}`;
  })
  .join('\n\n');
const charts = groups
  .map(
    (g) =>
      `## ${g.name}\n\n${g.entries.map((e) => `- [${e.title}](${url}/charts/${e.id}): ${e.what} ${e.when}`).join('\n')}`,
  )
  .join('\n\n');
writeFileSync(
  `${dist}/llms-full.txt`,
  `${readFileSync('docs/public/llms.txt', 'utf8')}\n# Charts\n\n${charts}\n\n${guides.join('\n\n')}\n\n# Icons (@nervure/icons)\n\n${iconList}\n\n# Types\n\n\`\`\`ts\n${readFileSync('src/types.ts', 'utf8')}\`\`\`\n`,
);
console.log(
  `${pages.length} pages in the sitemap, in ${files.size} files: ${[...files].map(([n, u]) => `${n} ${u.length}`).join(', ')}`,
);
