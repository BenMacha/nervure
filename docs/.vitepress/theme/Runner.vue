<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData, withBase } from 'vitepress';

/**
 * Code that runs on this page. The frame is sandboxed without an origin: what is typed cannot reach the site,
 * its storage or its cookies, and nothing is sent anywhere.
 */
const props = withDefaults(defineProps<{ code: string; css?: string; height?: number }>(), { css: '', height: 360 });
const code = ref(props.code); const css = ref(props.css); const tab = ref<'js' | 'css'>('js'); const error = ref(''); const frame = ref<HTMLIFrameElement>(); const area = ref<HTMLTextAreaElement>(); const doc = ref(''); const { isDark } = useData();
const changed = computed(() => code.value !== props.code || css.value !== props.css);
const safe = (s: string) => s.replace(/<\/(script|style)/gi, '<\\/$1');
function run() {
  error.value = ''; const origin = location.origin; const dark = isDark.value;
  doc.value = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;background:${dark ? '#0d1f1b' : '#fff'};color:${dark ? '#e6f3f0' : '#16211e'};font-family:system-ui,sans-serif;${dark ? '--nervure-strong:#eef6f3;--nervure-label:#c6d8d2;--nervure-muted:#8ba69e;--nervure-grid:#23423a;--nervure-halo:#0d1f1b;--nervure-surface:#0d1f1b;--nervure-palette:#7aa2d6,#e7808d,#5cc7ba,#f0c674,#b48ad0,#7fc1f0,#c9c5be,#a5d678;' : ''}}#chart{box-sizing:border-box;height:100vh;padding:14px}</style><style>${safe(css.value)}</style><div id="chart"></div><script>onerror=(m,s,l,c,e)=>{parent.postMessage({nervure:String(e&&e.message||m)},'*')};onunhandledrejection=(e)=>{parent.postMessage({nervure:String(e.reason&&e.reason.message||e.reason)},'*')}<\/script><script src="${origin}${withBase('/nervure.min.js')}"><\/script><script src="${origin}${withBase('/nervure.samples.min.js')}"><\/script><script src="${origin}${withBase('/nervure.3d.min.js')}"><\/script><script src="${origin}${withBase('/nervure.themes.min.js')}"><\/script><script>(async()=>{const {createChart,createDashboard,registerChart,loadMap,live,poll,append,sample,svgEl}=nervure;const host=document.getElementById('chart');\n${safe(code.value)}\n})().catch((e)=>{parent.postMessage({nervure:e.message},'*')})<\/script>`;
}
function reset() { code.value = props.code; css.value = props.css; nextTick(run); }
function onMessage(e: MessageEvent) { if (e.source === frame.value?.contentWindow && typeof e.data?.nervure === 'string') error.value = e.data.nervure; }
function onKey(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
  if (e.key === 'Escape') area.value?.blur();
  if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const t = e.target as HTMLTextAreaElement; t.setRangeText('  ', t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); }
}
const box = ref<HTMLElement>(); let observer: IntersectionObserver | undefined;
onMounted(() => {
  addEventListener('message', onMessage);
  observer = new IntersectionObserver((entries) => { if (entries.some((x) => x.isIntersecting)) { observer?.disconnect(); run(); } }, { rootMargin: '300px' });
  observer.observe(box.value!);
});
onBeforeUnmount(() => { observer?.disconnect(); removeEventListener('message', onMessage); });
watch([() => props.code, () => props.css], reset); watch(isDark, run);
</script>

<template>
  <div ref="box" class="runner">
    <div class="runner-code">
      <div class="runner-bar" role="tablist" aria-label="Code">
        <button type="button" role="tab" :aria-selected="tab === 'js'" @click="tab = 'js'">JavaScript</button>
        <button type="button" role="tab" :aria-selected="tab === 'css'" @click="tab = 'css'">CSS</button>
        <span class="runner-space" />
        <button v-if="changed" type="button" @click="reset">Reset</button>
        <button type="button" class="runner-run" title="Ctrl + Enter" @click="run">Run</button>
      </div>
      <textarea v-if="tab === 'js'" ref="area" v-model="code" spellcheck="false" aria-label="JavaScript. Escape leaves the editor" @keydown="onKey" />
      <textarea v-else v-model="css" spellcheck="false" aria-label="CSS. Escape leaves the editor" placeholder="/* Style the marks: [data-series='Last year'] { opacity: .5 } */" @keydown="onKey" />
    </div>
    <div class="runner-view" :style="{ height: `${height}px` }">
      <iframe ref="frame" title="Result" sandbox="allow-scripts allow-downloads" :srcdoc="doc" />
      <p v-if="error" class="runner-error" role="alert">{{ error }}</p>
    </div>
  </div>
</template>

<style scoped>
.runner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border: 1px solid var(--line); border-radius: 6px; overflow: hidden; margin: 16px 0; }
.runner-code { display: flex; flex-direction: column; min-width: 0; border-right: 1px solid var(--line); background: var(--dew); }
.runner-bar { display: flex; gap: 2px; align-items: center; padding: 6px 8px; border-bottom: 1px solid var(--line); font-size: 13px; }
.runner-bar button { padding: 3px 10px; border-radius: 4px; color: var(--vp-c-text-2); }
.runner-bar button[aria-selected='true'] { background: var(--vp-c-bg); color: var(--vp-c-text-1); }
.runner-space { flex: 1; }
.runner-bar .runner-run { background: var(--sap-deep); color: #fff; font-weight: 600; }
textarea { flex: 1; min-height: 300px; resize: vertical; padding: 14px; border: 0; background: transparent; color: var(--vp-c-text-1); font: 13px/1.55 var(--vp-font-family-mono); tab-size: 2; white-space: pre; overflow: auto; }
.runner-view { position: relative; background: var(--vp-c-bg); }
iframe { display: block; width: 100%; height: 100%; border: 0; }
.runner-error { position: absolute; left: 12px; right: 12px; bottom: 12px; margin: 0; padding: 8px 12px; border-radius: 4px; background: #b5364a; color: #fff; font-size: 13px; }
@media (max-width: 860px) { .runner { grid-template-columns: minmax(0, 1fr); } .runner-code { border-right: 0; border-bottom: 1px solid var(--line); } textarea { min-height: 220px; } }
</style>
