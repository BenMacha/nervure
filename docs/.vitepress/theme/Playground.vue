<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue';
import type { ChartHandle, ChartSpec } from '../../../src/types';
import { examples } from './examples';

const id = ref(examples[0].id); const text = ref(''); const error = ref(''); const spec = shallowRef<ChartSpec>(examples[0].variants[0].spec);
const palette = ref(['#30466b', '#d1495b', '#2a9d8f', '#e9b44c']); let chart: ChartHandle | undefined;
const load = () => { spec.value = examples.find((e) => e.id === id.value)!.variants[0].spec; text.value = JSON.stringify(spec.value, null, 2); };
watch(id, load, { immediate: true });
watch(text, (v) => { try { spec.value = JSON.parse(v); error.value = ''; } catch (e) { error.value = (e as Error).message; } });
const paint = () => chart?.setPalette([...palette.value]);
async function save(kind: 'svg' | 'png') {
  if (!chart) return;
  const blob = kind === 'svg' ? new Blob([chart.toSVG()], { type: 'image/svg+xml' }) : await chart.toPNG(2);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `chart.${kind}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
</script>

<template>
  <div class="nv-bar">
    <label>Chart <select v-model="id"><option v-for="e in examples" :key="e.id" :value="e.id">{{ e.title }}</option></select></label>
    <span>Palette</span><input v-for="(_, i) in palette" :key="i" v-model="palette[i]" type="color" :aria-label="`Colour ${i + 1}`" @input="paint">
    <button type="button" @click="save('svg')">SVG</button><button type="button" @click="save('png')">PNG</button>
  </div>
  <Demo :spec="spec" :height="340" @ready="(c) => { chart = c; }" />
  <p v-if="error" class="nv-error">{{ error }}</p>
  <textarea v-model="text" class="nv-code" spellcheck="false" aria-label="Spec in JSON" />
  <p>Functions such as <code>format</code> cannot be written in JSON: use them in your code.</p>
</template>
