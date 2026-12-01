<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { curvePath } from '../../../src/core/path';
import { WORD, WORD_END } from '../data/word';

/** The name is written, then its last stroke goes on as a chart fed every second. */
const tail = ref(''); const live = ref(false); const points = ref<number[]>([95, 78, 88, 64, 74, 52, 66, 47, 58, 40, 52, 36]);
let timer: ReturnType<typeof setInterval> | undefined;
const W = 1000;
function draw(shift = 0) {
  const step = (W - WORD_END[0]) / (points.value.length - 1);
  tail.value = curvePath(points.value.map((y, i): [number, number] => [WORD_END[0] + i * step, i ? y : 95 - shift]), 'smooth');
}
onMounted(() => {
  draw();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  timer = setInterval(() => {
    if (document.hidden) return;
    live.value = true;
    const p = points.value; p.splice(1, 1); p.push(Math.max(22, Math.min(104, p[p.length - 1] + (Math.random() - 0.52) * 44))); draw();
  }, 1600);
});
onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <svg class="signature" :class="{ 'is-live': live }" viewBox="0 0 1004 128" role="img" aria-label="nervure">
    <path class="signature-word" pathLength="1" :d="WORD" />
    <path class="signature-tail" pathLength="1" :d="tail || 'M408 95L1000 36'" />
    <circle class="signature-dot" :cx="W" :cy="points[points.length - 1]" r="6" />
  </svg>
</template>

<style scoped>
.signature { display: block; width: 100%; overflow: visible; }
path { fill: none; stroke: currentColor; stroke-width: 6.5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; }
.signature-tail { stroke: var(--pollen); stroke-width: 4; transition: d 1.1s ease-in-out; }
.signature-dot { fill: var(--pollen); transition: cy 1.1s ease-in-out; animation: beat 1.6s ease-in-out 3.4s infinite; transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  .signature-word { animation: write 2.4s cubic-bezier(.45,.05,.4,1) .2s both; }
  .signature-tail { animation: write 1s ease-out 2.5s both; }
  .is-live .signature-tail { animation: none; stroke-dasharray: none; }
  .signature-dot { opacity: 1; }
}
@keyframes write { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes beat { 50% { transform: scale(1.5); } }
</style>
