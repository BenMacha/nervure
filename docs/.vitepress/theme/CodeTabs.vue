<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { tabsFor } from '../data/code';

const props = defineProps<{ spec: object }>();
const tabs = computed(() => tabsFor(props.spec)); const on = ref('React'); const copied = ref(false);
onMounted(() => { try { on.value = localStorage.getItem('nervure-framework') ?? 'React'; } catch { /* private window */ } });
function pick(name: string) { on.value = name; try { localStorage.setItem('nervure-framework', name); } catch { /* private window */ } }
const current = computed(() => tabs.value.find((t) => t.name === on.value) ?? tabs.value[0]);
async function copy() { await navigator.clipboard.writeText(current.value.code); copied.value = true; setTimeout(() => { copied.value = false; }, 1500); }
</script>

<template>
  <div class="code-tabs">
    <div class="code-tabs-bar" role="tablist" aria-label="Framework">
      <button v-for="t in tabs" :key="t.name" type="button" role="tab" :aria-selected="t.name === current.name" @click="pick(t.name)">{{ t.name }}</button>
      <button type="button" class="code-tabs-copy" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
    </div>
    <pre><code>{{ current.code }}</code></pre>
  </div>
</template>

<style scoped>
.code-tabs { border: 1px solid var(--line); border-radius: 6px; overflow: hidden; margin: 16px 0; background: var(--dew); }
.code-tabs-bar { display: flex; flex-wrap: wrap; gap: 2px; padding: 6px 8px; border-bottom: 1px solid var(--line); font-size: 13px; }
button { padding: 3px 10px; border-radius: 4px; color: var(--vp-c-text-2); }
button[aria-selected='true'] { background: var(--vp-c-bg); color: var(--vp-c-text-1); }
.code-tabs-copy { margin-left: auto; color: var(--sap-ink); }
pre { margin: 0; padding: 14px; overflow: auto; max-height: 420px; font: 13px/1.55 var(--vp-font-family-mono); }
</style>
