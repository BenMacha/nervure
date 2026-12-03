<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { withBase } from 'vitepress';
import { categories, icons, injectStyles, type IconDef, type Trigger, type Variant } from '@nervure/icons';
import { NvIcon } from '@nervure/icons/vue';

const all = Object.values(icons) as IconDef[];
const search = ref('');
const family = ref('all');
const variant = ref<Variant>('mono');
const animate = ref<Trigger>('hover');
const size = ref(32);
const stroke = ref(2);
const color = ref('');
const accent = ref('#2a9d8f');
const picked = ref<IconDef | null>(null);
const tab = ref('HTML');
const copied = ref(false);
// Replays the load animation when the choices change
const round = ref(0);
// First steps, by framework
const starts = [
  { name: 'HTML', code: `<script type="module">\n  import '@nervure/icons/element';\n<\/script>\n\n<nv-icon name="bell" animate="hover"></nv-icon>` },
  { name: 'JavaScript', code: `import { icon } from '@nervure/icons';\n\ndocument.querySelector('#bell').append(icon('bell', { animate: 'hover' }));` },
  { name: 'React', code: `import { Icon } from '@nervure/icons/react';\n\n<Icon name="bell" animate="hover" />` },
  { name: 'Vue', code: `import { NvIcon } from '@nervure/icons/vue';\n\n<NvIcon name="bell" animate="hover" />` },
];
const startTab = ref('HTML');
const start = computed(() => starts.find((s) => s.name === startTab.value)!);
watch([animate, variant], () => round.value++);
onMounted(() => injectStyles(document));

const found = computed(() => {
  const q = search.value.trim().toLowerCase();
  return all.filter(
    (i) => (family.value === 'all' || i.category === family.value) && (!q || `${i.name} ${i.tags.join(' ')}`.includes(q)),
  );
});
const grouped = computed(() =>
  categories.map((c) => ({ ...c, items: found.value.filter((i) => i.category === c.id) })).filter((g) => g.items.length),
);

const attrs = (kebab: boolean): string[] => {
  const out: string[] = [];
  if (size.value !== 24) out.push(kebab ? `size="${size.value}"` : `size={${size.value}}`);
  if (variant.value !== 'mono') out.push(`variant="${variant.value}"`);
  if (animate.value !== 'none') out.push(`animate="${animate.value}"`);
  if (stroke.value !== 2) out.push(kebab ? `stroke-width="${stroke.value}"` : `strokeWidth={${stroke.value}}`);
  if (color.value) out.push(`color="${color.value}"`);
  if (variant.value === 'duo' && accent.value !== '#2a9d8f') out.push(`accent="${accent.value}"`);
  return out;
};
const options = (): string => {
  const o: string[] = [];
  if (size.value !== 24) o.push(`size: ${size.value}`);
  if (variant.value !== 'mono') o.push(`variant: '${variant.value}'`);
  if (animate.value !== 'none') o.push(`animate: '${animate.value}'`);
  if (stroke.value !== 2) o.push(`strokeWidth: ${stroke.value}`);
  if (color.value) o.push(`color: '${color.value}'`);
  if (variant.value === 'duo' && accent.value !== '#2a9d8f') o.push(`accent: '${accent.value}'`);
  return o.length ? `, { ${o.join(', ')} }` : '';
};
const camel = (s: string) => s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const snippets = computed(() => {
  const i = picked.value;
  if (!i) return [];
  const a = attrs(true);
  const v = (vue: boolean) => (vue ? a : attrs(false)).map((x) => ` ${vue && x.startsWith('size=') ? `:${x}` : x}`).join('');
  return [
    { name: 'HTML', code: `<script type="module">\n  import { icon } from '@nervure/icons';\n  document.querySelector('#here').append(icon('${i.name}'${options()}));\n<\/script>` },
    { name: 'Web component', code: `<script type="module" src="https://cdn.jsdelivr.net/npm/@nervure/icons@0.2/cdn/nervure-icons.min.js"><\/script>\n<nv-icon name="${i.name}"${a.map((x) => ` ${x}`).join('')}></nv-icon>` },
    { name: 'React', code: `import { Icon } from '@nervure/icons/react';\n\n<Icon name="${i.name}"${v(false)} />` },
    { name: 'Vue', code: `<script setup>\nimport { NvIcon } from '@nervure/icons/vue';\n<\/script>\n\n<NvIcon name="${i.name}"${v(true)} />` },
    { name: 'One icon', code: `import { icon } from '@nervure/icons/core';\nimport { ${camel(i.name)} } from '@nervure/icons/icons/${i.name}';\n\nicon(${camel(i.name)}${options()});` },
  ];
});
const current = computed(() => snippets.value.find((s) => s.name === tab.value) ?? snippets.value[0]);
async function copy() {
  if (!current.value) return;
  try { await navigator.clipboard.writeText(current.value.code); copied.value = true; setTimeout(() => { copied.value = false; }, 1500); } catch { /* no clipboard */ }
}
async function pick(i: IconDef) { picked.value = i; await copy(); }
</script>

<template>
  <div class="nv-wide nv-page icons">
    <h1>{{ all.length }} animated icons</h1>
    <p class="nv-lead">Drawn by hand on a 24 grid with a 2 px round stroke. Each one draws itself in and has a motion of its own: the bell rings, the heart beats, the download drops. One colour, two colours or four tints of their own, for HTML, web components, React and Vue, with no dependency. Click an icon to copy its code; each one has its page.</p>
    <div class="icons-start">
      <div>
        <h2>Install</h2>
        <pre><code>npm install @nervure/icons</code></pre>
        <p>No dependency. Also with pnpm, yarn, bun, or one script tag:</p>
        <pre><code>&lt;script src="https://cdn.jsdelivr.net/npm/@nervure/icons@0.2/cdn/nervure-icons.min.js"&gt;&lt;/script&gt;</code></pre>
      </div>
      <div>
        <h2>Use</h2>
        <div class="icons-bar" role="tablist" aria-label="Framework">
          <button v-for="s in starts" :key="s.name" type="button" role="tab" :aria-selected="s.name === start.name" @click="startTab = s.name">{{ s.name }}</button>
        </div>
        <pre><code>{{ start.code }}</code></pre>
        <p><a :href="withBase('/icons/guide')">Full guide</a> · <a :href="withBase('/icons/compare/')">Compared with other sets</a>. The guide covers options, animation triggers, colours, accessibility and one icon per import. Click any icon below to get its code.</p>
      </div>
    </div>
    <div class="nv-form icons-tools" :style="{ color: color || undefined, '--nv-icon-accent': accent }">
      <input v-model="search" type="search" placeholder="Find an icon" aria-label="Find an icon" size="22">
      <label>Family <select v-model="family"><option value="all">All</option><option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option></select></label>
      <label>Colouring <select v-model="variant"><option value="mono">Mono</option><option value="duo">Duo</option><option value="color">Colour</option></select></label>
      <label>Animation <select v-model="animate"><option value="none">None</option><option value="load">On load</option><option value="hover">On hover</option><option value="click">On click</option><option value="loop">Loop</option></select></label>
      <label>Size <input v-model.number="size" type="range" min="16" max="64" step="4" aria-label="Size"> {{ size }}</label>
      <label>Stroke <input v-model.number="stroke" type="range" min="1" max="3" step=".25" aria-label="Stroke width"> {{ stroke }}</label>
      <label>Colour <input type="color" :value="color || '#16211e'" aria-label="Colour" @input="color = ($event.target as HTMLInputElement).value"></label>
      <label v-if="variant === 'duo'">Accent <input v-model="accent" type="color" aria-label="Accent"></label>
      <button v-if="color" type="button" @click="color = ''">Default colour</button>
    </div>

    <div v-if="picked" class="icons-code" aria-live="polite">
      <div class="icons-code-head">
        <NvIcon :name="picked" :size="40" :variant="variant" animate="loop" :stroke-width="stroke" :color="color || undefined" :accent="accent" />
        <strong>{{ picked.name }}</strong><span class="icons-tags">{{ picked.tags.join(', ') }} · motion: {{ picked.motion }}</span>
        <a class="icons-page" :href="withBase(`/icons/${picked.name}`)">Its page: motion, timing, colours</a>
        <button type="button" class="icons-close" @click="picked = null">Close</button>
      </div>
      <div class="icons-bar" role="tablist" aria-label="Code">
        <button v-for="s in snippets" :key="s.name" type="button" role="tab" :aria-selected="s.name === current?.name" @click="tab = s.name">{{ s.name }}</button>
        <button type="button" class="icons-copy" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
      </div>
      <pre><code>{{ current?.code }}</code></pre>
    </div>

    <section v-for="g in grouped" :key="g.id + round" class="icons-group">
      <h2>{{ g.name }} <small>{{ g.items.length }}</small></h2>
      <div class="icons-grid" :style="{ '--nv-icon-accent': accent, color: color || undefined }">
        <button v-for="i in g.items" :key="i.name" type="button" class="nv-icon-trigger" :class="{ on: picked?.name === i.name }" :title="`Copy the code of ${i.name}`" @click="pick(i)">
          <NvIcon :name="i" :size="size" :variant="variant" :animate="animate" :stroke-width="stroke" />
          <span>{{ i.name }}</span>
        </button>
      </div>
    </section>
    <p v-if="!found.length">No icon matches. <a href="https://github.com/nervurejs/nervure/issues/new/choose">Ask for it</a>.</p>
  </div>
</template>

<style scoped>
.icons-tools { position: sticky; top: var(--vp-nav-height, 64px); z-index: 5; background: var(--vp-c-bg); padding: 10px 0; border-bottom: 1px solid var(--line); }
.icons-tools label { display: inline-flex; gap: 6px; align-items: center; }
.icons-group { scroll-margin-top: 140px; }
.icons-group h2 small { font-size: 15px; color: var(--vp-c-text-2); font-weight: 400; }
.icons-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 6px; }
.icons-grid button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 104px; padding: 12px 4px; border-radius: 8px; border: 1px solid transparent; color: inherit; }
.icons-grid button:hover, .icons-grid button.on { border-color: var(--line); background: var(--vp-c-bg-alt); }
.icons-grid span { font-size: 12px; color: var(--vp-c-text-2); }
.icons-code { position: sticky; top: calc(var(--vp-nav-height, 64px) + 58px); z-index: 4; border: 1px solid var(--line); border-radius: 8px; background: var(--dew); margin: 14px 0; overflow: hidden; }
.icons-code-head { display: flex; gap: 12px; align-items: center; padding: 10px 14px; flex-wrap: wrap; }
.icons-tags { color: var(--vp-c-text-2); font-size: 13px; }
.icons-close { margin-left: auto; color: var(--sap-ink); }
.icons-page { color: var(--sap-ink); text-decoration: underline; text-underline-offset: 3px; font-size: 14px; }
.icons-bar { display: flex; flex-wrap: wrap; gap: 2px; padding: 6px 8px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); font-size: 13px; }
.icons-bar button { padding: 3px 10px; border-radius: 4px; color: var(--vp-c-text-2); }
.icons-bar button[aria-selected='true'] { background: var(--vp-c-bg); color: var(--vp-c-text-1); }
.icons-copy { margin-left: auto; color: var(--sap-ink) !important; }
pre { margin: 0; padding: 12px 14px; overflow: auto; font: 13px/1.55 var(--vp-font-family-mono); }
@media (max-width: 760px) { .icons-tools, .icons-code { position: static; } }
.icons-start { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px 40px; margin: 24px 0 32px; }
.icons-start h2 { margin: 0 0 8px; font-size: 18px; border: 0; padding: 0; }
.icons-start pre { margin: 8px 0; padding: 12px 14px; border-radius: 6px; background: var(--vp-c-bg-soft); overflow-x: auto; font-size: 13px; }
.icons-start p { margin: 6px 0; color: var(--vp-c-text-2); }
.icons-start a { color: var(--sap-ink); text-decoration: underline; text-underline-offset: 3px; }
</style>
