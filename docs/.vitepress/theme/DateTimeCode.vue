<script setup lang="ts">
// The code of one use of the date picker, in its four forms: plain JavaScript, web component, React, Vue.
import { computed, ref } from 'vue';

const props = defineProps<{ options: string; attributes: string }>();
const tabs = ['JavaScript', 'Web component', 'React', 'Vue'] as const;
const shown = ref<(typeof tabs)[number]>('JavaScript');
const copied = ref(false);

// "mode: 'range',\n  presets: true," becomes JSX props and a Vue options object
const pairs = computed(() =>
  props.options
    .split(/,\n\s*/)
    .map((p) => p.replace(/,$/, '').trim())
    .filter(Boolean)
    .map((p) => [p.slice(0, p.indexOf(':')).trim(), p.slice(p.indexOf(':') + 1).trim()] as const),
);
const code = computed<Record<(typeof tabs)[number], string>>(() => ({
  JavaScript: `import { createDatePicker } from '@nervure/datetime';\n\ncreateDatePicker('#field', {\n  ${props.options}\n  onChange: (selection) => console.log(selection.value, selection.start, selection.end),\n});`,
  'Web component': `<script type="module">import '@nervure/datetime/element';<\/script>\n\n<nv-datetime ${props.attributes} name="field"></nv-datetime>`,
  React: `import { DateTimePicker } from '@nervure/datetime/react';\n\n<DateTimePicker\n${pairs.value.map(([k, v]) => `  ${k}=${/^'.*'$/.test(v) ? `"${v.slice(1, -1)}"` : `{${v}}`}`).join('\n')}\n  onChange={(selection) => setValue(selection.value)}\n/>`,
  Vue: `<script setup>\nimport { ref } from 'vue';\nimport { NvDateTime } from '@nervure/datetime/vue';\nconst value = ref(null);\n<\/script>\n\n<template>\n  <NvDateTime v-model="value" :options="{ ${pairs.value.map(([k, v]) => `${k}: ${v}`).join(', ')} }" />\n</template>`,
}));
async function copy(): Promise<void> {
  await navigator.clipboard.writeText(code.value[shown.value]);
  copied.value = true;
  setTimeout(() => (copied.value = false), 1500);
}
</script>

<template>
  <div class="dt-code-tabs">
    <div role="tablist" class="dt-code-bar">
      <button v-for="t in tabs" :key="t" type="button" role="tab" :aria-selected="shown === t" @click="shown = t">{{ t }}</button>
      <button type="button" class="dt-code-copy" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
    </div>
    <pre><code>{{ code[shown] }}</code></pre>
  </div>
</template>

<style scoped>
.dt-code-tabs { border: 1px solid var(--vp-c-divider); border-radius: 10px; overflow: hidden; margin: 16px 0; }
.dt-code-bar { display: flex; flex-wrap: wrap; gap: 2px; padding: 6px; border-bottom: 1px solid var(--vp-c-divider); background: var(--vp-c-bg-soft); }
.dt-code-bar button { padding: 5px 10px; border-radius: 6px; font-size: 13px; color: var(--vp-c-text-2); cursor: pointer; }
.dt-code-bar button[aria-selected=true] { background: var(--vp-c-bg); color: var(--vp-c-text-1); font-weight: 600; }
.dt-code-copy { margin-left: auto; }
.dt-code-tabs pre { margin: 0; padding: 14px 16px; overflow-x: auto; font-size: 13px; line-height: 1.6; }
</style>
