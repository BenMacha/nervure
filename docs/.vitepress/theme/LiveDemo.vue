<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import Plot from './Plot.vue';
import { append, live, poll, type Live, type LiveStatus } from '../../../src/live';
import type { ChartHandle, XYSpec } from '../../../src/types';

const props = defineProps<{ kind: 'price' | 'cpu' }>();
const status = ref<LiveStatus>('connecting');
const start: XYSpec = props.kind === 'price'
  ? { type: 'xy', categories: [], series: [{ name: 'Price', data: [], curve: 'smooth', dots: false }] }
  : { type: 'xy', categories: [], legend: true, axes: [{ min: 0, max: 100, format: (v) => `${v} %` }], lines: [{ value: 85, label: 'Alert' }], series: [{ name: 'CPU', data: [], dots: false }, { name: 'Memory', data: [], dots: false }] };
let price = 100; let cpu = 40; let feed: Live | undefined;
// A pretend server: the page stays usable offline, and no third party is called.
const read = async () => {
  price = Math.max(20, price + (Math.random() - 0.48) * 4); cpu = Math.min(98, Math.max(4, cpu + (Math.random() - 0.5) * 16));
  return { time: new Date().toLocaleTimeString('en-GB'), Price: Math.round(price * 100) / 100, CPU: Math.round(cpu), Memory: Math.round(52 + cpu / 6) };
};
function ready(chart: ChartHandle) {
  feed = live(chart, start, poll(read, { every: 1000 }), {
    apply: (d, spec) => append(spec as XYSpec, d.time, props.kind === 'price' ? { Price: d.Price } : { CPU: d.CPU, Memory: d.Memory }, 40),
    onStatus: (s) => { status.value = s; },
  });
}
onBeforeUnmount(() => feed?.stop());
</script>

<template>
  <div>
  <div class="nv-form"><span>Status: <b>{{ status }}</b></span><button type="button" @click="status === 'paused' ? feed?.resume() : feed?.pause()">{{ status === 'paused' ? 'Resume' : 'Pause' }}</button></div>
  <Plot :spec="start" @ready="ready" />
  </div>
</template>
