<script setup lang="ts">
import { NvIcon } from '@nervure/icons/vue';
import type { IconName } from '@nervure/icons';

defineProps<{ name: string }>();
</script>

<template><NvIcon class="dash-icon" :name="name as IconName" :size="22" variant="duo" animate="load" /></template>

<style scoped>
.dash-icon { display: inline-block; vertical-align: -5px; margin-right: 8px; color: var(--vp-c-text-1); }
</style>
