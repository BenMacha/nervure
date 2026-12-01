<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue';
import { withBase } from 'vitepress';
import { areaOf, featuresOf, linesOf, middleOf } from '../../../src/geo/features';
import { azimuthalEqualArea } from '../../../src/geo/projections';
import { loadMap } from '../../../src/maps';
import type { GeoFeature, MapSpec, Topology } from '../../../src/types';
import Plot from './Plot.vue';

/** The world on one flat map, and any two countries at the same scale. */
const geo = shallowRef<Topology>(); const places = shallowRef<GeoFeature[]>([]); const projection = ref<MapSpec['projection']>('equalEarth'); const a = ref('GL'); const b = ref('CD');
onMounted(async () => { geo.value = await loadMap('world', `${location.origin}${withBase('/maps/')}`); places.value = featuresOf(geo.value).sort((x, y) => name(x).localeCompare(name(y))); });
const name = (f: GeoFeature) => String(f.properties?.name ?? f.id);
const spec = computed<MapSpec | null>(() => (geo.value ? { type: 'map', geo: geo.value, projection: projection.value, values: Object.fromEntries(places.value.map((f) => [String(f.id), areaOf(f)])), color: ['#dcefe9', '#2a9d8f', '#0c3b34'], format: { unit: 'km²', compact: true }, legend: true, zoom: true } : null));
const K = 320;
const shape = (f: GeoFeature) => { const p = azimuthalEqualArea(middleOf(f)); return linesOf(f).map((l) => `M${l.points.map(([lon, lat]) => { const q = p(lon, lat) ?? [0, 0]; return `${(q[0] * K).toFixed(1)} ${(q[1] * K).toFixed(1)}`; }).join('L')}Z`).join(''); };
const pair = computed(() => [a.value, b.value].map((id) => places.value.find((f) => String(f.id) === id)).filter((f): f is GeoFeature => !!f));
const square = (f: GeoFeature) => Math.round(areaOf(f)).toLocaleString('en-GB');
const ratio = computed(() => { const [x, y] = pair.value; if (!x || !y) return ''; const r = areaOf(x) / areaOf(y); return r >= 1 ? `${name(x)} is ${r.toFixed(1)} times as large as ${name(y)}.` : `${name(y)} is ${(1 / r).toFixed(1)} times as large as ${name(x)}.`; });
const size = computed(() => { const m = Math.max(...pair.value.flatMap((f) => { const p = azimuthalEqualArea(middleOf(f)); return linesOf(f).flatMap((l) => l.points.map(([lon, lat]) => { const q = p(lon, lat) ?? [0, 0]; return Math.max(Math.abs(q[0]), Math.abs(q[1])) * K; })); }), 10); return m * 1.05; });
</script>

<template>
  <div>
    <div class="nv-form"><label>Projection <select v-model="projection"><option value="equalEarth">Equal Earth, true sizes</option><option value="gallPeters">Gall-Peters, true sizes</option><option value="mercator">Mercator, sizes far from the truth</option><option value="naturalEarth">Natural Earth, a compromise</option></select></label></div>
    <Plot v-if="spec" :spec="spec" :height="470" /><div v-else style="height: 470px" />
    <h2 id="two">Two countries at the same scale</h2>
    <div class="nv-form"><select v-for="(m, i) in [a, b]" :key="i" :value="m" :aria-label="`Country ${i + 1}`" @change="i ? (b = ($event.target as HTMLSelectElement).value) : (a = ($event.target as HTMLSelectElement).value)"><option v-for="f in places" :key="String(f.id)" :value="String(f.id)">{{ name(f) }}</option></select></div>
    <svg v-if="pair.length === 2" class="true-size" :viewBox="`${-size} ${-size} ${size * 2} ${size * 2}`" role="img" :aria-label="ratio"><path v-for="(f, i) in pair" :key="String(f.id)" :d="shape(f)" :fill="i ? '#edb73b' : '#17766b'" fill-opacity=".55" :stroke="i ? '#b98a1d' : '#0c3b34'" :stroke-width="size / 260" /></svg>
    <p v-if="pair.length === 2"><b style="color: #17766b">{{ name(pair[0]) }}</b> {{ square(pair[0]) }} km², <b style="color: #a37a17">{{ name(pair[1]) }}</b> {{ square(pair[1]) }} km². {{ ratio }} Areas are measured on this simplified map: official figures differ a little.</p>
  </div>
</template>

<style scoped>
.true-size { display: block; width: 100%; max-height: 520px; background: var(--dew); border-radius: 6px; }
</style>
