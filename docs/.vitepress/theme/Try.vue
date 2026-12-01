<script setup lang="ts">
import snippets from '../data/snippets.json';
import Runner from './Runner.vue';

const props = defineProps<{ name: keyof typeof snippets }>();
const s = snippets[props.name];
</script>

<template><Runner :code="s.code" :css="s.css" :height="s.height" /></template>
