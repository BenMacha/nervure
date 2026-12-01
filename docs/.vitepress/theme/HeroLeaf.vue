<script setup lang="ts">
// The leaf of the logo, large, in light tones so it stands out on the leaf-green hero.
// It sways from its stem, its chart line draws itself, then its points pulse. Still for reduced motion.
</script>

<template>
  <svg class="hero-leaf" viewBox="0 0 128 128" aria-hidden="true">
    <defs>
      <linearGradient id="hero-leaf-fill" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="#9fe0d4" />
        <stop offset="1" stop-color="#e9f8f4" />
      </linearGradient>
    </defs>
    <g class="sway">
      <path class="blade" d="M18 110C10 52 46 14 114 14C118 82 78 118 18 110Z" fill="url(#hero-leaf-fill)" />
      <g class="veins" fill="none" stroke="#0c3b34" stroke-linecap="round" stroke-width="3" stroke-opacity=".28">
        <path d="M46 82L40 50" />
        <path d="M80 56L76 26" />
        <path d="M58 90L84 92" />
        <path d="M92 62L108 56" />
      </g>
      <path class="line" d="M18 110L46 82L58 90L80 56L92 62L108 22" pathLength="1" fill="none" stroke="#edb73b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
      <g class="dots" fill="#0c3b34" stroke="#edb73b" stroke-width="2.5">
        <circle cx="46" cy="82" r="5.5" />
        <circle cx="58" cy="90" r="5.5" />
        <circle cx="80" cy="56" r="5.5" />
        <circle cx="92" cy="62" r="5.5" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.hero-leaf {
  position: absolute;
  right: max(24px, calc((100vw - 1280px) / 2 + 24px));
  bottom: clamp(28px, 5vw, 64px);
  width: clamp(190px, 25vw, 350px);
  height: auto;
  overflow: visible;
  pointer-events: none;
  filter: drop-shadow(0 18px 30px rgba(0, 0, 0, 0.28));
}
/* swaying from the stem, at the bottom left of the leaf */
.sway {
  transform-box: view-box;
  transform-origin: 14% 86%;
  animation: sway 7s ease-in-out infinite alternate;
}
.line {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: draw 1.6s 0.4s cubic-bezier(0.65, 0, 0.35, 1) forwards;
}
.dots circle {
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0;
  animation: pop 0.45s ease-out forwards, pulse 3.2s 2.6s ease-in-out infinite;
}
.dots circle:nth-child(1) { animation-delay: 0.9s, 2.6s; }
.dots circle:nth-child(2) { animation-delay: 1.1s, 2.9s; }
.dots circle:nth-child(3) { animation-delay: 1.35s, 3.2s; }
.dots circle:nth-child(4) { animation-delay: 1.55s, 3.5s; }
@keyframes sway {
  from { transform: rotate(-3deg) translateY(0); }
  to { transform: rotate(3deg) translateY(-6px); }
}
@keyframes draw {
  to { stroke-dashoffset: 0; }
}
@keyframes pop {
  from { opacity: 0; transform: scale(0.2); }
  to { opacity: 1; transform: scale(1); }
}
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.35); }
}
@media (max-width: 1100px) {
  .hero-leaf { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .sway, .line, .dots circle { animation: none; }
  .line { stroke-dashoffset: 0; }
  .dots circle { opacity: 1; }
}
</style>
