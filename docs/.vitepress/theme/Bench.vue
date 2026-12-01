<script setup lang="ts">
import bench from '../data/bench.json';
import Plot from './Plot.vue';
import type { XYSpec } from '../../../src/types';

const kb = (b: number) => Math.round((b / 1024) * 10) / 10;
const spec: XYSpec = { type: 'xy', horizontal: true, categories: bench.bundles.map((b) => b.name), format: (v) => `${v} kB`, series: [{ name: 'gzipped', kind: 'bar', data: bench.bundles.map((b) => kb(b.gzip)), showLabel: true, color: '#2a9d8f' }] };
</script>

<template>
  <div>
    <Plot :spec="spec" :height="300" />
    <table><thead><tr><th>In the bundle</th><th>Minified</th><th>Gzipped</th><th>Brotli</th><th>Time to bundle</th></tr></thead><tbody><tr v-for="b in bench.bundles" :key="b.name"><td>{{ b.name }}</td><td>{{ kb(b.minified) }} kB</td><td>{{ kb(b.gzip) }} kB</td><td>{{ kb(b.brotli) }} kB</td><td>{{ b.build }} ms</td></tr></tbody></table>
    <p>With <code>nervure/lazy</code>, {{ kb(bench.lazy.entry) }} kB load at the start, and each chart type is a file of its own. Building the SVG of a chart takes {{ bench.draw.median }} ms in the middle of the {{ bench.draw.charts }} samples and {{ bench.draw.slowest }} ms for the slowest, in jsdom. Measured on {{ bench.date }} with esbuild, {{ bench.machine }}. Run it yourself: <code>npm run bench</code>.</p>
  </div>
</template>
