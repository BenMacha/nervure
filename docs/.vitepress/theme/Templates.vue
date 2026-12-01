<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createDashboard, type Dashboard } from '../../../src/dashboard';
import { template } from '../../../src/templates';

const props = defineProps<{ name: string }>();
const host = ref<HTMLElement>(); let board: Dashboard | undefined; const seed = ref(4);
const draw = () => { board?.destroy(); board = createDashboard(host.value!, { items: template(props.name, seed.value), link: true, editable: true, rowHeight: 92, locale: 'en-GB', animation: { start: 'visible' } }); };
onMounted(draw); watch(() => props.name, draw); onBeforeUnmount(() => board?.destroy());
const again = () => { seed.value = Math.floor(Math.random() * 9999); draw(); };
</script>

<template><div><div class="nv-form"><button type="button" @click="again">New data</button><button type="button" @click="board?.play()">Play</button></div><div ref="host" /></div></template>
