<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createDashboard, type Dashboard } from '../../../src/dashboard';
import { sample } from '../../../src/samples';
import { icon, type IconName } from '@nervure/icons';

const marks: Record<string, IconName> = { revenue: 'growth', orders: 'cart', goal: 'target', rank: 'list-checks', trend: 'chart-combo', share: 'chart-donut', flow: 'sankey', calendar: 'calendar' };

const host = ref<HTMLElement>(); let board: Dashboard | undefined; const seed = ref(4);
const items = () => [['revenue', 'Revenue', 'kpi', 3, 2], ['orders', 'Orders', 'kpi', 3, 2], ['goal', 'Goal', 'liquid', 3, 2], ['rank', 'Progress', 'progress', 3, 2], ['trend', 'This year', 'mixed', 8, 3], ['share', 'Products', 'donut', 4, 3], ['flow', 'Visitors', 'sankey', 7, 3], ['calendar', 'Days', 'calendar', 5, 3]].map(([id, title, kind, width, height], i) => ({ id: id as string, title: title as string, width: width as number, height: height as number, spec: sample(kind as string, seed.value + i), icon: marks[id as string] }));
onMounted(() => { board = createDashboard(host.value!, { items: items(), link: true, editable: true, rowHeight: 96, locale: 'en-GB', icon: (name) => icon(name as IconName, { size: 18, variant: 'duo', animate: 'hover' }) }); });
const again = () => { seed.value = Math.floor(Math.random() * 9999); items().forEach((x) => board?.update(x.id, x.spec)); };
onBeforeUnmount(() => board?.destroy());
</script>

<template><div><div class="nv-form"><button type="button" @click="again">New data</button><button type="button" @click="board?.play()">Play</button></div><div ref="host" /></div></template>
