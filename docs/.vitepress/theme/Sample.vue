<script setup lang="ts">
import { computed } from 'vue';
import { sample } from '../../../src/samples';
import { seedOf } from '../data/catalog';
import Plot from './Plot.vue';

const props = withDefaults(defineProps<{ kind: string; height?: number; seed?: number }>(), { height: 220 });
const spec = computed(() => sample(props.kind, props.seed ?? seedOf(props.kind)));
</script>

<template><Plot :spec="spec" :height="height" /></template>
