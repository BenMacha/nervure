// Measures what nervure weighs in a bundle, and how long it takes to bundle and to draw. Writes docs/.vitepress/data/bench.json.
import { writeFileSync } from 'node:fs';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import os from 'node:os';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';

const cases = [
  [
    'One chart: gauge',
    `import { createChart, registerChart } from './dist/core/index.js'; import { gauge } from './dist/charts/basic/gauge.js'; registerChart('gauge', gauge); globalThis.x = createChart;`,
  ],
  [
    'One chart: pie',
    `import { createChart, registerChart } from './dist/core/index.js'; import { pie } from './dist/charts/basic/pie.js'; registerChart('pie', pie); globalThis.x = createChart;`,
  ],
  [
    'Lines and bars',
    `import { createChart, registerChart } from './dist/core/index.js'; import { xy } from './dist/charts/basic/xy/index.js'; registerChart('xy', xy); globalThis.x = createChart;`,
  ],
  [
    'Candlestick',
    `import { createChart, registerChart } from './dist/core/index.js'; import { candlestick } from './dist/charts/finance/candlestick.js'; registerChart('candlestick', candlestick); globalThis.x = createChart;`,
  ],
  [
    'Map',
    `import { createChart, registerChart } from './dist/core/index.js'; import { map } from './dist/charts/map/map.js'; registerChart('map', map); globalThis.x = createChart;`,
  ],
  ['Every chart', `import { createChart } from './dist/index.js'; globalThis.x = createChart;`],
  [
    'Live data only',
    `import { live, poll, events, socket, append } from './dist/live.js'; globalThis.x = [live, poll, events, socket, append];`,
  ],
];
const bundles = [];
for (const [name, contents] of cases) {
  const times = [];
  let code;
  for (let i = 0; i < 6; i++) {
    const t = performance.now();
    const r = await build({
      stdin: { contents, resolveDir: process.cwd() },
      bundle: true,
      minify: true,
      format: 'esm',
      write: false,
    });
    times.push(performance.now() - t);
    code = r.outputFiles[0].contents;
  }
  bundles.push({
    name,
    minified: code.length,
    gzip: gzipSync(code).length,
    brotli: brotliCompressSync(code).length,
    build: Math.round(times.sort((a, b) => a - b)[3]),
  });
}
const lazy = await build({
  stdin: {
    contents: `import { createChart } from './dist/lazy.js'; globalThis.x = createChart;`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  splitting: true,
  format: 'esm',
  outdir: '/tmp/lazy',
  write: false,
});
const entry = lazy.outputFiles.find((f) => f.path.endsWith('stdin.js'));
const meta = lazy.outputFiles.length;

const dom = new JSDOM('<div></div>');
for (const k of ['document', 'XMLSerializer', 'HTMLElement', 'Element', 'SVGElement']) globalThis[k] = dom.window[k];
globalThis.cancelAnimationFrame = () => undefined;
const { createChart } = await import('../dist/index.js');
const { sample, samples } = await import('../dist/samples.js');
const draws = Object.keys(samples)
  .map((kind) => {
    const spec = sample(kind, 4);
    const times = [];
    for (let i = 0; i < 9; i++) {
      const host = document.createElement('div');
      const t = performance.now();
      createChart(host, spec, { animation: false }).destroy();
      times.push(performance.now() - t);
    }
    return times.sort((a, b) => a - b)[4];
  })
  .sort((a, b) => a - b);
const result = {
  date: new Date().toISOString().slice(0, 10),
  machine: `${os.cpus()[0].model || process.arch}, Node ${process.version}`,
  bundles,
  lazy: { entry: gzipSync(entry.contents).length, files: meta },
  draw: {
    charts: draws.length,
    median: +draws[Math.floor(draws.length / 2)].toFixed(1),
    slowest: +draws.at(-1).toFixed(1),
  },
};
writeFileSync('docs/.vitepress/data/bench.json', `${JSON.stringify(result, null, 2)}\n`);
console.table(bundles);
console.log(result.lazy, result.draw, result.machine);
