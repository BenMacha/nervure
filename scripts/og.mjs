// Draws the images shown when a page is shared: docs/public/og/*.png, 1200 x 630. Needs dist (npm run build).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';
import wawoff2 from 'wawoff2';

const require = createRequire(import.meta.url);
const out = 'docs/public/og';
mkdirSync(out, { recursive: true });
const font = async (file, name) => {
  const path = `/tmp/${name}.ttf`;
  writeFileSync(path, await wawoff2.decompress(readFileSync(require.resolve(file))));
  return path;
};
const fontFiles = [
  await font('@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2', 'a4'),
  await font('@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2', 'a7'),
];
const bundle = await build({
  entryPoints: ['docs/.vitepress/data/catalog.ts'],
  bundle: true,
  format: 'esm',
  write: false,
});
const { catalog, seedOf } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`
);
const word = /WORD = '([^']+)'/.exec(readFileSync('docs/.vitepress/data/word.ts', 'utf8'))[1];
const tail = 'M408 95C424 86 438 70 456 66C474 62 486 78 504 72C520 66 534 44 552 38';

const dom = new JSDOM('');
for (const k of ['document', 'XMLSerializer', 'HTMLElement', 'Element', 'getComputedStyle'])
  globalThis[k] =
    typeof dom.window[k] === 'function' && k === 'getComputedStyle' ? dom.window[k].bind(dom.window) : dom.window[k];
globalThis.cancelAnimationFrame = () => undefined;
const { createChart } = await import('../dist/index.js');
await import('../dist/3d.js');
await import('../dist/themes.js');
const { sample } = await import('../dist/samples.js');
const { topoFeatures } = await import('../dist/geo/features.js');

const draw = (spec, w, h) => {
  const host = document.createElement('div');
  Object.defineProperties(host, { clientWidth: { value: w }, clientHeight: { value: h } });
  const chart = createChart(host, spec, {
    animation: false,
    locale: 'en-GB',
    theme: { font: 'Atkinson Hyperlegible' },
  });
  // innerHTML writes HTML entities (&nbsp; from number formats): XML only knows numeric ones
  const inner = chart.svg.innerHTML.replace(/&nbsp;/g, '&#160;');
  chart.destroy();
  return inner;
};
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wrap = (t, n) =>
  t.split(' ').reduce(
    (l, x) => {
      if ((l.at(-1) + x).length > n) l.push(x);
      else l[l.length - 1] = `${l.at(-1)} ${x}`.trim();
      return l;
    },
    [''],
  );
const squares = Array.from({ length: 12 * 22 }, (_, i) => {
  const x = i % 22;
  const y = Math.floor(i / 22);
  const rib = Math.abs(y - 12 * (0.85 - (x / 22) * 0.7));
  return `<rect x="${x * 55 + 2}" y="${y * 53 + 2}" width="50" height="48" rx="4" fill="#3fb8a8" opacity="${(0.05 + Math.max(0, 0.16 - rib * 0.03)).toFixed(2)}"/>`;
}).join('');
// `spec` is a chart, or markup ready to place in the white frame
const page = (title, text, spec) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" font-family="Atkinson Hyperlegible"><rect width="1200" height="630" fill="#0c3b34"/>${squares}<g transform="translate(56 34) scale(.5)" fill="none" stroke-linecap="round"><path d="${tail}" stroke="#edb73b" stroke-width="6"/><path d="${word}" stroke="#fff" stroke-width="8"/></g>${wrap(
    title,
    17,
  )
    .map((l, i) => `<text x="56" y="${190 + i * 62}" font-size="56" font-weight="700" fill="#fff">${esc(l)}</text>`)
    .join('')}${wrap(text, 34)
    .slice(0, 4)
    .map(
      (l, i) =>
        `<text x="56" y="${210 + wrap(title, 17).length * 62 + i * 36}" font-size="27" fill="#d4ebe5">${esc(l)}</text>`,
    )
    .join(
      '',
    )}<text x="56" y="586" font-size="24" fill="#edb73b">nervurejs.github.io</text><rect x="580" y="60" width="570" height="510" rx="14" fill="#fff"/><svg x="612" y="92" width="506" height="446" viewBox="0 0 506 446">${typeof spec === 'string' ? spec : draw(spec, 506, 446)}</svg></svg>`;
const save = (name, svg) =>
  writeFileSync(
    `${out}/${name}.png`,
    new Resvg(svg, { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Atkinson Hyperlegible' } })
      .render()
      .asPng(),
  );

for (const e of catalog) save(`chart-${e.id}`, page(e.title, e.what, sample(e.kind, seedOf(e.kind))));
const geo = JSON.parse(readFileSync('maps/world.json', 'utf8'));
const world = {
  type: 'map',
  geo,
  projection: 'orthographic',
  rotate: [14, 24],
  color: ['#dcefe9', '#2a9d8f', '#0c3b34'],
  values: Object.fromEntries(topoFeatures(geo).map((f, i) => [f.id, (i * 37) % 100])),
};
save('maps', page('Maps of every country', 'World, continents, regions and municipalities in SVG.', world));
save(
  'nervure',
  page(
    'Charts, maps and diagrams in SVG',
    'For React, Vue, Svelte, Angular, Symfony, Laravel and HTML. Free, MIT.',
    sample('candlestick', 4),
  ),
);

// One image by section of the site
const iconsBundle = await build({
  entryPoints: ['packages/icons/src/index.ts'],
  bundle: true,
  format: 'esm',
  write: false,
});
const { iconSvg } = await import(
  `data:text/javascript;base64,${Buffer.from(iconsBundle.outputFiles[0].contents).toString('base64')}`
);
const shown = [
  'bell',
  'heart',
  'chart-pie',
  'rocket',
  'house',
  'truck',
  'coffee',
  'trophy',
  'sun',
  'cloud',
  'lock',
  'map',
  'camera',
  'music',
  'leaf',
  'gift',
  'calendar',
  'users',
  'mail',
  'star',
];
const grid = shown
  .map((name, i) =>
    iconSvg(name, { size: 72, color: '#0c3b34' }).replace(
      '<svg ',
      `<svg x="${(i % 5) * 104 + 9}" y="${Math.floor(i / 5) * 108 + 7}" `,
    ),
  )
  .join('');
// A month with a range picked, for the page of the date picker
const calendar = Array.from({ length: 35 }, (_, i) => {
  const x = (i % 7) * 72 + 5;
  const y = Math.floor(i / 7) * 86 + 60;
  const day = i - 1;
  if (day < 1 || day > 31) return '';
  const inRange = day >= 9 && day <= 19;
  const end = day === 9 || day === 19;
  return `<rect x="${x}" y="${y}" width="${inRange && !end ? 72 : 64}" height="64" rx="${end ? 14 : 0}" fill="${end ? '#e04f39' : inRange ? '#f8d9d3' : 'none'}"/><text x="${x + 32}" y="${y + 42}" font-size="26" font-weight="${end ? 700 : 400}" text-anchor="middle" fill="${end ? '#fff' : '#0c3b34'}">${day}</text>`;
}).join('');
const calendarHead = `<text x="253" y="34" font-size="30" font-weight="700" text-anchor="middle" fill="#0c3b34">December 2026</text>`;
const sections = [
  [
    'datetime',
    'Date and time picker',
    'Day, range, week, month, quarter, year or hour, in any time zone and 28 languages.',
    calendarHead + calendar,
  ],
  ['icons', 'Animated icons in SVG', '1003 icons drawn by hand, for HTML, React and Vue.', grid],
  [
    'dashboards',
    'Dashboard templates',
    'Real estate, restaurants, sport, health, business, finance and more.',
    sample('mixed', 4),
  ],
  ['guide', 'The nervure guide', 'Install, frameworks, colours, animation, live data and export.', sample('radar', 4)],
  ['compare', 'nervure compared', 'With Chart.js, ECharts, ApexCharts, Highcharts and Recharts.', sample('ranking', 4)],
  [
    'ai',
    'Charts from AI assistants',
    'An MCP server, a skill and a plugin for Claude, ChatGPT and others.',
    sample('network', 4),
  ],
];
for (const [name, title, text, spec] of sections) save(name, page(title, text, spec));
console.log(`${catalog.length + 2 + sections.length} images`);
