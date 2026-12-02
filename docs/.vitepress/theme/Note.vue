<script setup lang="ts">
import { onMounted, ref } from 'vue';

/** A note by hand, with an arrow drawn when the reader gets there. */
const props = withDefaults(defineProps<{ to?: 'left' | 'right' | 'down' | 'up' | 'none' }>(), { to: 'down' });
const host = ref<HTMLElement>(); const seen = ref(false);
const ARROWS = { down: 'M8 4C30 8 38 26 26 52M14 42L26 54L40 44', up: 'M8 54C32 50 40 30 28 6M16 16L28 4L40 14', left: 'M56 10C44 34 24 38 6 30M16 20L4 30L18 40', right: 'M4 10C16 34 36 38 54 30M44 20L56 30L42 40', none: '' };
onMounted(() => { const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { seen.value = true; o.disconnect(); } }, { threshold: 0.6 }); o.observe(host.value!); });
</script>

<template>
  <span ref="host" class="note" :class="[`note-${props.to}`, { 'is-seen': seen }]"><span class="note-text"><slot /></span><svg v-if="props.to !== 'none'" viewBox="0 0 60 60" width="44" height="44" aria-hidden="true"><path pathLength="1" :d="ARROWS[props.to]" /></svg></span>
</template>

<style scoped>
.note { display: inline-flex; align-items: center; gap: 6px; font-family: 'Caveat', cursive; font-weight: 700; font-size: 27px; line-height: 1.15; color: var(--sap-ink); }
.note-down, .note-up { flex-direction: column; align-items: flex-start; }
.note-up { flex-direction: column-reverse; }
.note-left { flex-direction: row-reverse; }
.note-text { display: inline-block; transform: rotate(-2.5deg); }
path { fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.is-seen path { stroke-dashoffset: 0; transition: stroke-dashoffset .9s ease-out .2s; }
</style>
