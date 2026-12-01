<script setup lang="ts">
import { onMounted, ref } from 'vue';

/** A floor of small squares. A wave crosses it, and it lights up under the pointer. CSS only moves opacity and transform. */
const props = withDefaults(defineProps<{ columns?: number; rows?: number }>(), { columns: 28, rows: 12 });
const host = ref<HTMLElement>();
const cells = Array.from({ length: props.columns * props.rows }, (_, i) => {
  const x = i % props.columns; const y = Math.floor(i / props.columns);
  // The wave follows a vein: a slanted midrib, with branches on both sides.
  const rib = Math.abs(y - props.rows * (0.85 - (x / props.columns) * 0.7)); const branch = Math.abs(((x + rib * 1.4) % 6) - 3);
  return { delay: -((x * 0.16 + rib * 0.22) % 7).toFixed(2), strength: (0.1 + Math.max(0, 0.5 - rib * 0.07) * (branch < 1 || rib < 0.8 ? 1 : 0.35)).toFixed(2) };
});
onMounted(() => {
  const e = host.value!; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const area = e.parentElement!;
  area.addEventListener('pointermove', (p) => {
    const b = e.getBoundingClientRect(); const x = Math.floor(((p.clientX - b.left) / b.width) * props.columns); const y = Math.floor(((p.clientY - b.top) / b.height) * props.rows);
    const cell = e.children[y * props.columns + x]; if (!cell || cell.classList.contains('is-lit')) return;
    cell.classList.add('is-lit'); setTimeout(() => cell.classList.remove('is-lit'), 700);
  });
});
</script>

<template>
  <div ref="host" class="squares" aria-hidden="true" :style="{ '--columns': columns, '--rows': rows }"><i v-for="(c, i) in cells" :key="i" :style="{ animationDelay: `${c.delay}s`, '--strength': c.strength }" /></div>
</template>

<style scoped>
.squares { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--columns), 1fr); grid-template-rows: repeat(var(--rows), 1fr); gap: 4px; padding: 4px; overflow: hidden; pointer-events: none; }
i { border-radius: 3px; background: currentColor; opacity: calc(var(--strength) * 0.35); transition: opacity .7s, transform .7s; }
i.is-lit { opacity: .55; transform: scale(.72) rotate(12deg); transition: none; animation: none; }
@media (prefers-reduced-motion: no-preference) { i { animation: wave 7s ease-in-out infinite; } }
@keyframes wave { 0%, 62%, 100% { opacity: calc(var(--strength) * 0.3); transform: none; } 30% { opacity: var(--strength); transform: scale(.86); } }
@media (max-width: 700px) { .squares { grid-template-columns: repeat(14, 1fr); } i:nth-child(n + 169) { display: none; } }
</style>
