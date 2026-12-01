<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { CURRENCIES, createFigure, type Figure, type FormatOptions } from '../../../src/figure';

const host = ref<HTMLElement>(); let figure: Figure | undefined;
const value = ref(1284500); const reference = ref(1100000); const label = ref('last year'); const kind = ref<'currency' | 'percent' | 'unit' | 'plain'>('currency'); const currency = ref('EUR'); const unit = ref('kg'); const short = ref(true); const from = ref(1000); const letters = ref(true); const locale = ref('fr-FR'); const show = ref<'percent' | 'value' | 'both'>('percent'); const lower = ref(false);
const format = computed<FormatOptions>(() => ({ ...(kind.value === 'currency' ? { currency: currency.value } : kind.value === 'percent' ? { percent: true } : kind.value === 'unit' ? { unit: unit.value } : {}), ...(short.value ? { compact: from.value, ...(letters.value ? { letters: ['K', 'M', 'B'] } : {}) } : {}) }));
const options = computed(() => ({ value: Number(value.value) || 0, format: format.value, locale: locale.value, compare: { value: Number(reference.value) || 0, label: label.value, show: show.value, lowerIsBetter: lower.value } }));
const code = computed(() => `createFigure(host, ${JSON.stringify(options.value, null, 2).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'")});`);
onMounted(() => { figure = createFigure(host.value!, { ...options.value, animation: { start: 'visible' } }); });
watch(options, (o) => figure?.update(o)); onBeforeUnmount(() => figure?.destroy());
const dice = () => { value.value = Math.round(Math.random() * 4e6); reference.value = Math.round(Math.random() * 4e6); };
</script>

<template>
  <div class="figure-demo">
    <div ref="host" class="figure-big" />
    <div class="nv-form">
      <label>Figure <input v-model.number="value" type="number" style="width: 130px"></label>
      <label>Compare with <input v-model.number="reference" type="number" style="width: 130px"></label>
      <label>called <input v-model="label" type="text" size="10"></label>
      <button type="button" @click="dice">New figures</button><button type="button" @click="figure?.play()">Play</button>
    </div>
    <div class="nv-form">
      <label>Format <select v-model="kind"><option value="currency">currency</option><option value="percent">percent</option><option value="unit">unit</option><option value="plain">plain</option></select></label>
      <select v-if="kind === 'currency'" v-model="currency" aria-label="Currency"><option v-for="c in CURRENCIES" :key="c">{{ c }}</option></select>
      <input v-if="kind === 'unit'" v-model="unit" type="text" size="6" aria-label="Unit">
      <label>Language <select v-model="locale"><option value="fr-FR">français</option><option value="en-US">English</option><option value="ar-TN">العربية</option><option value="de-DE">Deutsch</option></select></label>
      <label><input v-model="short" type="checkbox"> short from</label><select v-model.number="from" aria-label="Short from" :disabled="!short"><option :value="1000">1 000</option><option :value="10000">10 000</option><option :value="1000000">1 000 000</option></select>
      <label><input v-model="letters" type="checkbox" :disabled="!short"> K, M, B</label>
    </div>
    <div class="nv-form"><label>Difference in <select v-model="show"><option value="percent">percent</option><option value="value">value</option><option value="both">both</option></select></label><label><input v-model="lower" type="checkbox"> lower is better</label></div>
    <pre class="figure-code"><code>{{ code }}</code></pre>
  </div>
</template>

<style scoped>
.figure-big { min-height: 120px; }
.figure-big :deep(.nervure-figure-value) { font: 700 clamp(44px, 8vw, 84px) / 1.1 'Familjen Grotesk Variable', sans-serif; letter-spacing: -.02em; }
.figure-big :deep(.nervure-figure-compare) { font-size: 20px; }
.figure-code { padding: 14px; border: 1px solid var(--line); border-radius: 6px; background: var(--dew); overflow: auto; font: 13px/1.55 var(--vp-font-family-mono); }
</style>
