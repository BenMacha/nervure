<script setup lang="ts">
import { computed } from 'vue';
import { examples } from './examples';

const props = defineProps<{ id: string }>();
const example = computed(() => examples.find((e) => e.id === props.id)!);
</script>

<template><Demo v-for="(v, i) in example.variants" :key="`${id}-${i}`" :spec="v.spec" :height="v.height" /></template>
