<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useData } from 'vitepress';
import { createChart } from '../../../src/index';
import '../../../src/3d';
import '../../../src/themes';
import type { ChartHandle, ChartSpec, RenderOptions } from '../../../src/types';

/** A chart of the site; its colours come from the stylesheet. */
const props = withDefaults(defineProps<{ spec: ChartSpec; height?: number; options?: RenderOptions }>(), { height: 300 });
const emit = defineEmits<{ ready: [chart: ChartHandle] }>();
const host = ref<HTMLElement>(); const chart = shallowRef<ChartHandle>(); const { isDark } = useData();
const options = (): RenderOptions => ({ locale: 'en-GB', animation: { start: 'visible' }, ...props.options });
onMounted(() => { chart.value = createChart(host.value!, props.spec, options()); emit('ready', chart.value); });
watch(() => props.spec, (s) => chart.value?.update(s, { ...options(), animation: props.options?.animation ?? true }));
watch(isDark, () => requestAnimationFrame(() => chart.value?.resize()));
onBeforeUnmount(() => chart.value?.destroy());
</script>

<template><div ref="host" class="plot" :style="{ height: `${height}px` }" /></template>
