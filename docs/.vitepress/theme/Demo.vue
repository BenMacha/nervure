<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import { NervureChart } from '../../../src/vue';
import type { ChartHandle, ChartSpec } from '../../../src/types';

defineProps<{ spec: ChartSpec; height?: number }>();
const emit = defineEmits<{ ready: [chart: ChartHandle] }>();
const { isDark } = useData();
const theme = computed(() => (isDark.value
  ? { strong: '#f3f4f6', label: '#d1d5db', muted: '#9ca3af', grid: '#33383f', halo: '#1b1b1f', surface: '#1b1b1f', palette: ['#7aa2d6', '#e7808d', '#5cc7ba', '#f0c674', '#b48ad0', '#7fc1f0', '#c9c5be', '#a5d678'] }
  : undefined));
</script>

<template>
  <div class="nv-card"><div :style="{ height: `${height ?? 300}px` }"><ClientOnly><NervureChart :spec="spec" :theme="theme" locale="en-GB" @ready="(c) => emit('ready', c)" /></ClientOnly></div></div>
</template>
