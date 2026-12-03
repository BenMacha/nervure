<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createDashboard, type Dashboard } from '../../../src/dashboard';
import { template } from '../../../src/templates';
import { icon } from '@nervure/icons';
import type { IconName } from '@nervure/icons';

// Each icon draws itself in with its card, then moves again when the pointer comes over the card
const mark = (name: string) => { const svg = icon(name as IconName, { size: 18, variant: 'duo', animate: 'load' }); setTimeout(() => svg.setAttribute('data-animate', 'hover'), 2400); return svg; };

const props = defineProps<{ name: string }>();
const host = ref<HTMLElement>(); let board: Dashboard | undefined; const seed = ref(4);
const draw = () => { board?.destroy(); board = createDashboard(host.value!, { items: template(props.name, seed.value), link: true, editable: true, rowHeight: 92, locale: 'en-GB', animation: { start: 'visible' }, icon: mark }); };
onMounted(draw); watch(() => props.name, draw); onBeforeUnmount(() => board?.destroy());
const again = () => { seed.value = Math.floor(Math.random() * 9999); draw(); };
</script>

<template><div><div class="nv-form"><button type="button" @click="again">New data</button><button type="button" @click="board?.play()">Play</button></div><div ref="host" /></div></template>
