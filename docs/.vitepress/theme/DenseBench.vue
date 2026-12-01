<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { createChart } from '../../../src/index';
import { random } from '../../../src/samples';
import type { ChartHandle, ScatterPoint } from '../../../src/types';

const host = ref<HTMLElement>(); let chart: ChartHandle | undefined;
const count = ref(100000); const render = ref<'canvas' | 'svg'>('canvas'); const took = ref<number | null>(null);
// Two clouds of made-up points, the same for every visitor.
const points = (n: number): ScatterPoint[] => { const r = random(7); return Array.from({ length: n }, (_, i) => { const g = i % 2; const a = r(0, 628) / 100; const d = Math.abs(r.normal(1, 0, 18)[0] ?? 0); return { x: 50 + g * 40 + Math.cos(a) * d, y: 50 + g * 25 + Math.sin(a) * d * 0.7, label: `Point ${i + 1}`, group: g ? 'B' : 'A', radius: 1.5 }; }); };
const run = () => { const data = points(count.value); chart?.destroy(); const t = performance.now(); chart = createChart(host.value!, { type: 'scatter', data, render: render.value, legend: true }, { animation: false }); took.value = Math.round(performance.now() - t); };
onBeforeUnmount(() => chart?.destroy());
</script>

<template>
  <div>
    <div ref="host" style="height: 360px" />
    <div class="nv-form">
      <label>Points <select v-model.number="count"><option :value="3000">3 000</option><option :value="20000">20 000</option><option :value="100000">100 000</option></select></label>
      <label>Drawn with <select v-model="render"><option value="canvas">canvas</option><option value="svg">SVG</option></select></label>
      <button type="button" @click="run">Draw</button>
      <span v-if="took !== null">{{ took }} ms in your browser</span>
    </div>
  </div>
</template>
