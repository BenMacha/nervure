<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { withBase } from 'vitepress';
import { createChart } from '../../../src/index';
import { loadMap } from '../../../src/maps';
import type { ChartHandle, MapSpec } from '../../../src/types';

const host = ref<HTMLElement>(); const chart = shallowRef<ChartHandle>(); let observer: IntersectionObserver | undefined;
onMounted(() => {
  observer = new IntersectionObserver(async (e) => {
    if (!e[0].isIntersecting) return; observer?.disconnect();
    const geo = await loadMap('world', `${location.origin}${withBase('/maps/')}`); const ids = (Object.values(geo.objects)[0] as { geometries: { id: string }[] }).geometries.map((g) => g.id);
    const spec: MapSpec = { type: 'map', geo, projection: 'orthographic', rotate: [14, 26], zoom: true, color: ['#1d6a5e', '#2a9d8f', '#edb73b'], values: Object.fromEntries(ids.map((id, i) => [id, (i * 37) % 100])), routes: ([[46.7, 24.7], [2.35, 48.86], [-74, 40.7], [35.2, 31.9]] as [number, number][]).map((to) => ({ from: [10.18, 36.8], to, color: '#ffffff' })), points: [{ lon: 10.18, lat: 36.8, label: 'Tunis', color: '#ffffff' }] };
    chart.value = createChart(host.value!, spec, { locale: 'en-GB' });
  }, { rootMargin: '200px' });
  observer.observe(host.value!);
});
onBeforeUnmount(() => { observer?.disconnect(); chart.value?.destroy(); });
</script>

<template><div ref="host" style="height: 460px" /></template>
