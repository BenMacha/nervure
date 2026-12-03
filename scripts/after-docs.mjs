// After the site is built: counts the sitemap and writes llms-full.txt.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const dist = 'docs/.vitepress/dist';
const url = 'https://nervurejs.github.io';
const sitemap = readFileSync(`${dist}/sitemap.xml`, 'utf8');
writeFileSync(
  `${dist}/sitemap.xml`,
  sitemap.replace(/^(<\?xml[^>]*\?>)/, '$1<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>'),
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
console.log(`${(sitemap.match(/<loc>/g) ?? []).length} pages in the sitemap`);
