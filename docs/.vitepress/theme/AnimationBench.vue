<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createChart } from '../../../src/index';
import { sample } from '../../../src/samples';
import type { AnimationOptions, ChartHandle } from '../../../src/types';

const host = ref<HTMLElement>(); let chart: ChartHandle | undefined;
const kind = ref('bar_grouped'); const speed = ref(1); const easing = ref('cubic-bezier(.22,1,.36,1)'); const effect = ref<'default' | 'fade'>('default'); const stagger = ref(true);
const options = computed<AnimationOptions>(() => ({ speed: speed.value, easing: easing.value, effect: effect.value, stagger: stagger.value }));
const play = () => chart?.update(sample(kind.value, 4), { animation: options.value });
onMounted(() => { chart = createChart(host.value!, sample(kind.value, 4), { animation: { ...options.value, start: 'visible' } }); });
watch([kind, options], play); onBeforeUnmount(() => chart?.destroy());
</script>

<template>
  <div>
    <div ref="host" style="height: 280px" />
    <div class="nv-form">
      <label>Chart <select v-model="kind"><option value="bar_grouped">bars</option><option value="line">lines</option><option value="sankey">sankey</option><option value="rose">rose</option><option value="tree">tree</option></select></label>
      <label>Speed <input v-model.number="speed" type="range" min="0.25" max="3" step="0.25"> {{ speed }}×</label>
      <label>Easing <select v-model="easing"><option value="cubic-bezier(.22,1,.36,1)">soft</option><option value="linear">linear</option><option value="cubic-bezier(.34,1.56,.64,1)">bounce</option><option value="steps(8)">steps</option></select></label>
      <label><input v-model="stagger" type="checkbox"> one after the other</label>
      <label><input type="checkbox" :checked="effect === 'fade'" @change="effect = effect === 'fade' ? 'default' : 'fade'"> fade</label>
      <button type="button" @click="play">Play</button>
    </div>
  </div>
</template>
