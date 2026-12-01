<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import { catalog, groups, seedOf } from '../data/catalog';
import { literal } from '../data/code';
import { sample } from '../../../src/samples';
import type { ChartHandle, ChartSpec, RenderOptions } from '../../../src/types';
import CodeTabs from './CodeTabs.vue';
import Note from './Note.vue';
import Plot from './Plot.vue';

const PALETTES: Record<string, string[]> = { nervure: ['#30466b', '#d1495b', '#2a9d8f', '#e9b44c', '#7a5195', '#4f9dde'], leaf: ['#0c3b34', '#17766b', '#2a9d8f', '#8ab17d', '#e9c46a', '#f4a261'], sea: ['#03045e', '#0077b6', '#00b4d8', '#90e0ef', '#48cae4', '#023e8a'], market: ['#264653', '#e76f51', '#2a9d8f', '#f4a261', '#6d597a', '#b56576'], ink: ['#111827', '#374151', '#6b7280', '#9ca3af', '#d1d5db', '#4b5563'] };
const kind = ref('mixed'); const seed = ref(4); const text = ref(''); const error = ref(''); const spec = shallowRef<ChartSpec>(sample('mixed', 4)); const chart = shallowRef<ChartHandle>();
const palette = ref([...PALETTES.nervure]); const heading = ref(''); const subheading = ref(''); const caption = ref(''); const font = ref(''); const height = ref(420); const speed = ref(1); const start = ref('load'); const moves = ref(true); const toolbar = ref(true); const zoom = ref(false);
const shown = computed<ChartSpec>(() => ({ ...spec.value, ...(heading.value ? { heading: heading.value } : {}), ...(subheading.value ? { subheading: subheading.value } : {}) }) as ChartSpec);
const options = computed<RenderOptions>(() => ({ theme: { palette: palette.value, ...(font.value ? { font: font.value } : {}) }, animation: moves.value ? { speed: speed.value } : false, toolbar: toolbar.value ? { options: { caption: caption.value || undefined } } : false, zoom: zoom.value }));
const load = () => { spec.value = sample(kind.value, seed.value); text.value = JSON.stringify(spec.value, null, 1).replace(/\[\s+((?:-?[\d.]+|null|"[^"]*")(?:,\s+(?:-?[\d.]+|null|"[^"]*"))*)\s+\]/g, (_, x: string) => `[${x.replace(/\s*\n\s*/g, ' ')}]`); error.value = ''; };
const dice = () => { const e = catalog[Math.floor(Math.random() * catalog.length)]; const p = Object.values(PALETTES); palette.value = [...p[Math.floor(Math.random() * p.length)]]; seed.value = Math.floor(Math.random() * 9999); kind.value = e.kind; load(); };
const newData = () => { seed.value = Math.floor(Math.random() * 9999); load(); };
function edit(value: string) { text.value = value; try { spec.value = JSON.parse(value) as ChartSpec; error.value = ''; } catch (e) { error.value = (e as Error).message; } }
watch(kind, () => { seed.value = seedOf(kind.value); load(); });
watch(options, (o) => chart.value?.update(shown.value, o));
const link = ref('');
async function share() { const state = { kind: kind.value, seed: seed.value, palette: palette.value, heading: heading.value, subheading: subheading.value }; link.value = `${location.origin}${location.pathname}#${encodeURIComponent(JSON.stringify(state))}`; await navigator.clipboard.writeText(link.value); }
onMounted(() => { load(); try { const s = JSON.parse(decodeURIComponent(location.hash.slice(1))); if (catalog.some((e) => e.kind === s.kind)) { kind.value = s.kind; seed.value = Number(s.seed) || 4; if (Array.isArray(s.palette)) palette.value = s.palette.filter((c: unknown) => /^#[0-9a-f]{6}$/i.test(String(c))).slice(0, 8); heading.value = String(s.heading ?? '').slice(0, 120); subheading.value = String(s.subheading ?? '').slice(0, 160); queueMicrotask(() => { seed.value = Number(s.seed) || 4; load(); }); } } catch { /* no shared chart */ } });
const save = (format: 'svg' | 'png' | 'csv') => chart.value?.download(format, 'nervure', { title: undefined, caption: caption.value || undefined });
const js = computed(() => `createChart(host, ${literal(shown.value)}, ${literal({ theme: options.value.theme, animation: options.value.animation })});`);
async function copy() { await navigator.clipboard.writeText(js.value); }
</script>

<template>
  <div class="nv-wide nv-page">
    <div class="editor-head"><h1>Editor</h1><Note to="none">nothing leaves your browser</Note></div>
    <div class="nv-form">
      <label>Chart <select v-model="kind"><optgroup v-for="g in groups" :key="g.id" :label="g.name"><option v-for="e in g.entries" :key="e.kind" :value="e.kind">{{ e.title }}</option></optgroup></select></label>
      <button type="button" @click="newData">New data</button><button type="button" class="editor-dice" @click="dice">Surprise me</button>
      <span class="editor-gap" /><button type="button" @click="save('svg')">SVG</button><button type="button" @click="save('png')">PNG</button><button type="button" @click="save('csv')">CSV</button><button type="button" @click="copy">Copy the code</button><button type="button" @click="share">{{ link ? 'Link copied' : 'Share' }}</button>
    </div>
    <div class="editor">
      <div class="editor-view"><Plot :spec="shown" :height="height" :options="options" @ready="(c) => { chart = c; }" /></div>
      <div class="editor-side">
        <fieldset><legend>Colours</legend><div class="nv-form"><input v-for="(_, i) in palette" :key="i" v-model="palette[i]" type="color" :aria-label="`Colour ${i + 1}`"><button type="button" aria-label="Add a colour" @click="palette.push('#888888')">+</button></div><div class="nv-form"><button v-for="(p, name) in PALETTES" :key="name" type="button" @click="palette = [...p]">{{ name }}</button></div></fieldset>
        <fieldset><legend>Text</legend><div class="editor-text"><input v-model="heading" type="text" placeholder="Title in the drawing" aria-label="Title"><input v-model="subheading" type="text" placeholder="Subtitle" aria-label="Subtitle"><input v-model="caption" type="text" placeholder="Caption, in the saved file only" aria-label="Caption"><select v-model="font" aria-label="Font"><option value="">font of the page</option><option value="Georgia, serif">Georgia</option><option value="'Mynerve', cursive">handwritten</option><option value="ui-monospace, monospace">monospace</option></select></div></fieldset>
        <fieldset><legend>Movement and size</legend><div class="nv-form"><label><input v-model="moves" type="checkbox"> animated</label><label>Speed <input v-model.number="speed" type="range" min="0.25" max="3" step="0.25"></label><label>Height <input v-model.number="height" type="range" min="160" max="640" step="20"></label><label><input v-model="toolbar" type="checkbox"> export menu</label><label><input v-model="zoom" type="checkbox"> zoom</label><button type="button" @click="chart?.play()">Play</button></div></fieldset>
      </div>
    </div>
    <h2>Data</h2>
    <textarea class="editor-data" :value="text" spellcheck="false" aria-label="Spec in JSON" @input="edit(($event.target as HTMLTextAreaElement).value)" />
    <p v-if="error" class="editor-error" role="alert">{{ error }}</p>
    <h2>In your project</h2>
    <CodeTabs :spec="shown" />
  </div>
</template>

<style scoped>
.editor-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 32px; }
.editor-gap { flex: 1; }
.nv-form .editor-dice { background: var(--pollen); border-color: var(--pollen); color: #1c1a10; font-weight: 700; }
.editor { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 36px; margin-top: 18px; }
.editor-view { min-width: 0; }
fieldset { border: 0; padding: 0; margin: 0 0 18px; }
legend { font-weight: 700; padding: 0; }
.editor-text { display: grid; gap: 8px; margin-top: 8px; }
.editor-text > * { border: 1px solid var(--line); border-radius: 5px; padding: 6px 10px; background: var(--vp-c-bg); color: var(--vp-c-text-1); }
.editor-data { width: 100%; min-height: 300px; padding: 14px; border: 1px solid var(--line); border-radius: 6px; background: var(--dew); font: 13px/1.55 var(--vp-font-family-mono); color: var(--vp-c-text-1); }
.editor-error { color: var(--berry); }
@media (max-width: 900px) { .editor { grid-template-columns: minmax(0, 1fr); } }
</style>
