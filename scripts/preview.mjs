// Draws the animated picture of the readme: docs/public/preview.svg. CSS only, so that it moves inside an <img>.
import { readFileSync, writeFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const dom = new JSDOM('');
for (const k of ['document', 'XMLSerializer', 'HTMLElement', 'Element']) globalThis[k] = dom.window[k];
globalThis.cancelAnimationFrame = () => undefined;
const { createChart } = await import('../dist/index.js');
const { sample } = await import('../dist/samples.js');
const { topoFeatures } = await import('../dist/geo/features.js');
const word = /WORD = '([^']+)'/.exec(readFileSync('docs/.vitepress/data/word.ts', 'utf8'))[1];
const geo = JSON.parse(readFileSync('maps/world.json', 'utf8'));
const world = {
  type: 'map',
  geo,
  projection: 'orthographic',
  rotate: [14, 24],
  color: ['#dcefe9', '#2a9d8f', '#0c3b34'],
  values: Object.fromEntries(topoFeatures(geo).map((f, i) => [f.id, (i * 37) % 100])),
};
const charts = [
  sample('candlestick', 4),
  sample('sankey', 3),
  sample('rose', 7),
  sample('bars3d', 2),
  sample('chord', 6),
  sample('stream', 3),
  sample('pipeline', 5),
  sample('pitch', 4),
  sample('sunburst', 4),
  sample('bump', 3),
  sample('flowchart', 1),
  sample('hexmap', 3),
  sample('mixed', 5),
  sample('ranking', 4),
  world,
];
const [W, H, COLS] = [300, 210, 5];
const PERIOD = 14;
const cells = charts.map((spec, k) => {
  const host = document.createElement('div');
  Object.defineProperties(host, { clientWidth: { value: W }, clientHeight: { value: H } });
  const chart = createChart(host, spec, { animation: false, locale: 'en-GB' });
  chart.svg.querySelectorAll('title,[data-part="hover"],[data-part="guide"]').forEach((e) => e.remove());
  const marks = [...chart.svg.querySelectorAll('[data-part="series"] > *, [data-part="links"] > *')].slice(0, 220);
  marks.forEach((e, i) => {
    const line = e.getAttribute('fill') === 'none' && e.tagName === 'path' && !e.getAttribute('stroke-dasharray');
    if (line) e.setAttribute('pathLength', '1');
    e.setAttribute('class', line ? 'l' : e.hasAttribute('transform') ? 'o' : 'm');
    e.setAttribute(
      'style',
      `${e.getAttribute('style') ?? ''};animation-delay:${(k * 0.12 + Math.min(1.6, (i / Math.max(1, marks.length)) * 1.6)).toFixed(2)}s`,
    );
  });
  const out = `<svg x="${36 + (k % COLS) * (W + 30)}" y="${150 + Math.floor(k / COLS) * (H + 32)}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${chart.svg.innerHTML}</svg>`;
  chart.destroy();
  return out.replace(/(\d+\.\d{2})\d+/g, '$1');
});
const width = 36 * 2 + COLS * W + (COLS - 1) * 30;
const height = 150 + 3 * H + 2 * 32 + 30;
const squares = Array.from(
  { length: 60 * 5 },
  (_, i) =>
    `<rect class="s" x="${(i % 60) * 29}" y="${Math.floor(i / 60) * 24}" width="25" height="20" rx="3" style="animation-delay:-${(((i % 60) * 0.11 + Math.floor(i / 60) * 0.4) % 6).toFixed(2)}s"/>`,
).join('');
writeFileSync(
  'docs/public/preview.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Charts drawn by nervure" font-family="system-ui,sans-serif"><style>
.m,.l,.o{animation:${PERIOD}s cubic-bezier(.22,1,.36,1) infinite both}.m{animation-name:m;transform-box:fill-box;transform-origin:50% 80%}.l{animation-name:l;stroke-dasharray:1}.o{animation-name:o}
@keyframes m{0%{opacity:0;transform:scale(.5)}7%,92%{opacity:1;transform:none}97%,100%{opacity:0;transform:none}}@keyframes o{0%{opacity:0}6%,92%{opacity:1}97%,100%{opacity:0}}@keyframes l{0%{stroke-dashoffset:1;opacity:1}10%,92%{stroke-dashoffset:0;opacity:1}97%,100%{stroke-dashoffset:0;opacity:0}}
.s{fill:#3fb8a8;opacity:.1;animation:s 6s ease-in-out infinite}@keyframes s{30%{opacity:.5}60%{opacity:.1}}.w{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;animation:w ${PERIOD}s ease-in-out infinite both}.t{animation-name:t}@keyframes w{0%{stroke-dashoffset:1}14%,100%{stroke-dashoffset:0}}@keyframes t{0%,13%{stroke-dashoffset:1}20%,100%{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.m,.l,.o,.s,.w{animation:none}.l,.w{stroke-dasharray:none}}
</style><rect width="${width}" height="${height}" fill="#fff"/><rect width="${width}" height="120" fill="#0c3b34"/><g>${squares}</g><g transform="translate(36 -2) scale(1.05)"><path class="w" pathLength="1" d="${word}" stroke="#fff" stroke-width="7"/><path class="w t" pathLength="1" d="M408 95C424 86 438 70 456 66C474 62 486 78 504 72C520 66 534 44 552 38C590 30 620 74 664 60C700 48 730 66 780 46C840 22 880 70 930 52" stroke="#edb73b" stroke-width="5"/></g>${cells.join('')}</svg>`,
);
console.log('preview.svg');
