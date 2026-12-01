<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue';
import { useData, withBase } from 'vitepress';
import { loadMap } from '../../../src/maps';
import type { ChartHandle, MapSpec } from '../../../src/types';
import CodeTabs from './CodeTabs.vue';
import Plot from './Plot.vue';
import Runner from './Runner.vue';

interface Page { path: string; name: string; projection: MapSpec['projection']; places: { id: string; name: string; name_fr?: string; name_ar?: string }[]; slug: string }
const props = defineProps<{ page: Page }>();
const spec = shallowRef<MapSpec>(); const failed = ref(false); const chart = shallowRef<ChartHandle>(); const { isDark } = useData();
const values = Object.fromEntries(props.page.places.map((p, i) => [p.id, ((i * 37) % 90) + 8]));
onMounted(async () => { try { spec.value = { type: 'map', geo: await loadMap(props.page.path, `${location.origin}${withBase('/maps/')}`), projection: props.page.projection, values, legend: true, zoom: true, color: isDark.value ? ['#16453c', '#5cc7ba', '#f0c674'] : ['#dcefe9', '#2a9d8f', '#0c3b34'] }; } catch { failed.value = true; } });
const first = props.page.places.slice(0, 4);
const code = computed(() => `const geo = await loadMap('${props.page.path}');\n\ncreateChart(host, {\n  type: 'map',\n  geo,\n  projection: '${props.page.projection}',\n  values: {\n${first.map((p, i) => `    '${p.id}': ${((i * 37) % 90) + 8}, // ${p.name}`).join('\n')}\n  },\n  color: ['#dcefe9', '#2a9d8f', '#0c3b34'],\n  legend: true,\n  zoom: true,\n});`);
const tabs = computed(() => ({ type: 'map', geo: `await loadMap("${props.page.path}")`, projection: props.page.projection, values: Object.fromEntries(first.map((p, i) => [p.id, ((i * 37) % 90) + 8])), legend: true }));
</script>

<template>
  <div>
    <Plot v-if="spec" :spec="spec" :height="460" :options="{ toolbar: { fileName: page.slug } }" @ready="(c) => { chart = c; }" />
    <p v-else-if="failed">The map could not be loaded. <a :href="withBase(`/maps/${page.path}.json`)">Open its file</a>.</p>
    <div v-else style="height: 460px" />
    <p class="map-save"><button type="button" class="nv-button" @click="chart?.download('svg', page.slug)">Save as SVG</button> <button type="button" class="nv-button" @click="chart?.download('png', page.slug)">Save as PNG</button> <a :href="withBase(`/maps/${page.path}.json`)">TopoJSON file</a></p>
    <h2 id="code">Put your figures on it</h2>
    <ClientOnly><Runner :code="code" :height="400" /></ClientOnly>
    <h2 id="framework">In your framework</h2>
    <CodeTabs :spec="tabs" />
  </div>
</template>

<style scoped>
.map-save { display: flex; flex-wrap: wrap; gap: 12px 18px; align-items: center; }
</style>
