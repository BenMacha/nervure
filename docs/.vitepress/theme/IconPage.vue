<script setup lang="ts">
// The page of one icon: preview with its settings, how it moves, its colours, its code, its neighbours.
import { computed, onMounted, ref, watch } from 'vue';
import { withBase } from 'vitepress';
import { categories, colorsOf, icons, iconSvg, injectStyles, timing, type IconDef, type Trigger, type Variant } from '@nervure/icons';
import { NvIcon } from '@nervure/icons/vue';

const props = defineProps<{ name: string }>();
const def = computed(() => (icons as Record<string, IconDef>)[props.name]);
const family = computed(() => categories.find((c) => c.id === def.value.category)?.name ?? '');
const time = computed(() => timing(def.value));
const own = computed(() => colorsOf(def.value));

const variant = ref<Variant>('color');
const animate = ref<Trigger>('loop');
const size = ref(96);
const stroke = ref(2);
const accent = ref('#2a9d8f');
const tints = ref<string[]>([]);
const round = ref(0);
watch(def, () => { tints.value = [...own.value]; }, { immediate: true });
watch([animate, variant, def], () => round.value++);
onMounted(() => injectStyles(document));
const changed = computed(() => tints.value.map((c, i) => (c !== own.value[i] ? c : '')));
const changedAny = computed(() => changed.value.some(Boolean));

/** What each motion does, in words. */
const SAYS: Record<string, string> = {
  draw: 'draws itself, stroke after stroke',
  write: 'writes its marked strokes again, one after the other',
  ring: 'swings like a ringing bell',
  beat: 'beats twice, like a heart',
  spin: 'turns a full circle',
  drop: 'drops in from above and settles',
  rise: 'rises from below and settles',
  grow: 'grows up from its base',
  fall: 'slides down into place',
  flow: 'flows in from the left',
  fill: 'fills from left to right',
  scan: 'looks around',
  pulse: 'swells and comes back',
  swing: 'swings on its pivot',
  shake: 'shakes from side to side',
  blink: 'blinks',
  float: 'floats gently',
  flicker: 'flickers like a flame',
  flash: 'flashes twice',
  flip: 'flips over',
  send: 'flies off and comes back',
  nudge: 'nudges in its direction',
  pop: 'pops in, one part after the other',
  bounce: 'bounces twice',
  tilt: 'tilts and comes back',
  lid: 'lifts its lid',
};
const s = (ms: number) => `${Number((ms / 1000).toFixed(2))} s`;
const rows = computed(() => {
  const t = time.value;
  return [
    ['Motion', `${t.motion}: it ${SAYS[t.motion] ?? 'moves'}${t.enters ? ' (its moving part comes in: it is hidden before)' : ''}.`],
    ['Duration', `${s(t.duration)} for one play.`],
    ['animate="load"', `Draws in, then plays once when it appears (${s(t.duration)} after the drawing), and stops.`],
    ['animate="hover"', 'Plays once each time the pointer comes over it, or over a parent with the class nv-icon-trigger.'],
    ['animate="click"', 'Plays once on each click, or when you call play().'],
    ['animate="loop"', t.steady ? `Repeats without end, at a steady speed: one turn every ${s(t.loop)}.` : `Repeats without end: one turn every ${s(t.loop)}, the motion in the first 60 % and a rest after it.`],
    ['animate="none"', 'Still. The default.'],
    ['Less motion', 'Readers who ask their system for less motion see the finished icon, still, whatever the trigger.'],
  ];
});

const neighbours = computed(() => Object.values(icons as Record<string, IconDef>).filter((i) => i.category === def.value.category && i.name !== def.value.name));

const camel = (x: string) => x.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
const attrs = (react: boolean): string[] => {
  const out: string[] = [];
  if (size.value !== 24) out.push(react ? `size={${size.value}}` : `size="${size.value}"`);
  if (variant.value !== 'mono') out.push(`variant="${variant.value}"`);
  if (animate.value !== 'none') out.push(`animate="${animate.value}"`);
  if (stroke.value !== 2) out.push(react ? `strokeWidth={${stroke.value}}` : `stroke-width="${stroke.value}"`);
  if (variant.value === 'duo' && accent.value !== '#2a9d8f') out.push(`accent="${accent.value}"`);
  return out;
};
const list = computed(() => changed.value.map((c) => (c ? `'${c}'` : "''")).join(', ').replace(/(, '')+$/, ''));
const opts = computed(() => {
  const o: string[] = [];
  if (size.value !== 24) o.push(`size: ${size.value}`);
  if (variant.value !== 'mono') o.push(`variant: '${variant.value}'`);
  if (animate.value !== 'none') o.push(`animate: '${animate.value}'`);
  if (stroke.value !== 2) o.push(`strokeWidth: ${stroke.value}`);
  if (variant.value === 'duo' && accent.value !== '#2a9d8f') o.push(`accent: '${accent.value}'`);
  if (variant.value === 'color' && changedAny.value) o.push(`colors: [${list.value}]`);
  return o.length ? `, { ${o.join(', ')} }` : '';
});
const n = computed(() => def.value.name);
const snippets = computed(() => {
  const a = attrs(false);
  const colorsAttr = variant.value === 'color' && changedAny.value ? ` colors="${changed.value.join(',').replace(/,+$/, '')}"` : '';
  const react = attrs(true).map((x) => ` ${x}`).join('') + (variant.value === 'color' && changedAny.value ? ` colors={[${list.value}]}` : '');
  const vue = a.map((x) => ` ${x.startsWith('size=') || x.startsWith('stroke-width=') ? `:${x}` : x}`).join('') + (variant.value === 'color' && changedAny.value ? ` :colors="[${list.value.replace(/'/g, "'")}]"` : '');
  const css = variant.value === 'color'
    ? `/* Change the tints of every colour icon of a block */\n.my-icons {\n${own.value.map((c, i) => `  --nv-icon-c${i + 1}: ${tints.value[i] ?? c};`).join('\n')}\n}`
    : variant.value === 'duo'
      ? `/* The two colours of the duo colouring */\n.my-icons {\n  color: #16211e;              /* strokes */\n  --nv-icon-accent: ${accent.value}; /* marks */\n  --nv-icon-fill: color-mix(in srgb, ${accent.value} 28%, transparent); /* areas */\n}`
      : `/* Mono: the icon takes the colour of the text */\n.my-icons { color: #16211e; }`;
  return [
    { name: 'HTML', code: `<script src="https://cdn.jsdelivr.net/npm/@nervure/icons@0.2/cdn/nervure-icons.min.js"><\/script>\n\n<nv-icon name="${n.value}"${a.map((x) => ` ${x}`).join('')}${colorsAttr}></nv-icon>` },
    { name: 'JavaScript', code: `import { icon } from '@nervure/icons';\n\ndocument.querySelector('#here').append(icon('${n.value}'${opts.value}));` },
    { name: 'React', code: `import { Icon } from '@nervure/icons/react';\n\n<Icon name="${n.value}"${react} />` },
    { name: 'Vue', code: `<script setup>\nimport { NvIcon } from '@nervure/icons/vue';\n<\/script>\n\n<NvIcon name="${n.value}"${vue} />` },
    { name: 'One icon', code: `import { icon } from '@nervure/icons/core';\nimport { ${camel(n.value)} } from '@nervure/icons/icons/${n.value}';\n\nicon(${camel(n.value)}${opts.value});` },
    { name: 'CSS', code: css },
    { name: 'SVG', code: iconSvg(def.value, { variant: variant.value, size: size.value, strokeWidth: stroke.value }) },
  ];
});
const tab = ref('HTML');
const current = computed(() => snippets.value.find((x) => x.name === tab.value) ?? snippets.value[0]);
const copied = ref(false);
async function copy() {
  try { await navigator.clipboard.writeText(current.value.code); copied.value = true; setTimeout(() => { copied.value = false; }, 1500); } catch { /* no clipboard */ }
}
const TINT_NAMES = ['outline', 'accent', 'areas', 'detail'];
</script>

<template>
  <div v-if="def" class="icon-page">
    <p class="nv-lead">The {{ def.name }} icon, in the family {{ family }}: {{ def.tags.join(', ') }}. It {{ SAYS[def.motion] ?? 'moves' }}. One colour, two colours or its own tints, at any size, in HTML, JavaScript, React and Vue.</p>

    <div class="ip-stage">
      <div class="ip-preview" :style="{ '--nv-icon-accent': accent }">
        <NvIcon :key="def.name + round" :name="def" :size="size" :variant="variant" :animate="animate" :stroke-width="stroke" :colors="changedAny ? changed : undefined" />
      </div>
      <div class="nv-form ip-tools">
        <label>Colouring <select v-model="variant"><option value="mono">Mono</option><option value="duo">Duo (two colours)</option><option value="color">Colour</option></select></label>
        <label>Animation <select v-model="animate"><option value="none">None</option><option value="load">On load</option><option value="hover">On hover</option><option value="click">On click</option><option value="loop">Loop</option></select></label>
        <button type="button" @click="round++">Play again</button>
        <label>Size <input v-model.number="size" type="range" min="16" max="160" step="4" aria-label="Size"> {{ size }}</label>
        <label>Stroke <input v-model.number="stroke" type="range" min="1" max="3" step=".25" aria-label="Stroke width"> {{ stroke }}</label>
        <label v-if="variant === 'duo'">Accent <input v-model="accent" type="color" aria-label="Accent"></label>
        <template v-if="variant === 'color'">
          <label v-for="(c, i) in tints" :key="i">{{ TINT_NAMES[i] }} <input v-model="tints[i]" type="color" :aria-label="`Tint ${i + 1}, ${TINT_NAMES[i]}`"></label>
          <button v-if="changedAny" type="button" @click="tints = [...own]">Its own tints</button>
        </template>
      </div>
    </div>

    <h2>How it moves</h2>
    <div class="ip-table"><table><tbody><tr v-for="[k, v] in rows" :key="k"><th scope="row"><code v-if="k.includes('=')">{{ k }}</code><template v-else>{{ k }}</template></th><td>{{ v }}</td></tr></tbody></table></div>

    <h2>Colours</h2>
    <div class="ip-colours">
      <div><h3>Mono</h3><p class="ip-row"><NvIcon :name="def" :size="40" /><NvIcon :name="def" :size="40" color="#d1495b" /><NvIcon :name="def" :size="40" color="#1c7ed6" /></p><p>One colour, the colour of the text (<code>currentColor</code>). Set <code>color</code> to change it.</p></div>
      <div><h3>Duo, two colours</h3><p class="ip-row"><NvIcon :name="def" :size="40" variant="duo" /><NvIcon :name="def" :size="40" variant="duo" accent="#d1495b" /><NvIcon :name="def" :size="40" variant="duo" accent="#f08c00" color="#1c3d5a" /></p><p>The strokes take <code>color</code>, the marks and the areas take <code>accent</code> (<code>--nv-icon-accent</code>, the areas at 28 %, or <code>--nv-icon-fill</code>).</p></div>
      <div><h3>Colour, its own tints</h3><p class="ip-row"><NvIcon :name="def" :size="40" variant="color" /><span v-for="(c, i) in own" :key="c + i" class="ip-swatch" :style="{ background: c }" :title="`--nv-icon-c${i + 1}: ${c}`" /></p><p>Four tints: <span v-for="(c, i) in own" :key="i"><code>--nv-icon-c{{ i + 1 }}</code> {{ TINT_NAMES[i] }} {{ c }}{{ i < 3 ? ', ' : '' }}</span>. Change one with <code>colors</code> or in CSS.</p></div>
    </div>

    <h2>Code</h2>
    <div class="ip-code">
      <div class="ip-bar" role="tablist" aria-label="Code">
        <button v-for="x in snippets" :key="x.name" type="button" role="tab" :aria-selected="x.name === current.name" @click="tab = x.name">{{ x.name }}</button>
        <button type="button" class="ip-copy" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
      </div>
      <pre><code>{{ current.code }}</code></pre>
    </div>
    <p class="ip-more"><code>npm install @nervure/icons</code> · <a :href="withBase('/icons/guide')">Icons guide</a> · <a :href="withBase('/icons/')">Every icon</a> · <a :href="withBase('/icons/compare/')">Compared with other sets</a></p>

    <h2>Same family: {{ family }}</h2>
    <div class="ip-grid">
      <a v-for="i in neighbours" :key="i.name" :href="withBase(`/icons/${i.name}`)" class="nv-icon-trigger"><NvIcon :name="i" :size="28" variant="color" animate="hover" /><span>{{ i.name }}</span></a>
    </div>
  </div>
</template>

<style scoped>
.ip-stage { display: grid; grid-template-columns: minmax(180px, 260px) 1fr; gap: 20px 32px; align-items: center; margin: 24px 0; }
.ip-preview { display: grid; place-items: center; min-height: 220px; border: 1px solid var(--line); border-radius: 12px; background: var(--vp-c-bg-alt); }
.ip-tools label { display: inline-flex; gap: 6px; align-items: center; text-transform: capitalize; }
.ip-table { overflow-x: auto; }
.ip-table table { display: table; width: 100%; margin: 8px 0; }
.ip-table th { white-space: nowrap; text-align: left; vertical-align: top; }
.ip-colours { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px 28px; }
.ip-colours h3 { margin: 8px 0; font-size: 17px; }
.ip-colours p { margin: 6px 0; color: var(--vp-c-text-2); font-size: 14px; }
.ip-row { display: flex; gap: 14px; align-items: center; color: var(--vp-c-text-1) !important; }
.ip-swatch { width: 20px; height: 20px; border-radius: 50%; border: 1px solid var(--line); }
.ip-code { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
.ip-bar { display: flex; flex-wrap: wrap; gap: 2px; padding: 6px 8px; border-bottom: 1px solid var(--line); font-size: 13px; background: var(--vp-c-bg-alt); }
.ip-bar button { padding: 3px 10px; border-radius: 4px; color: var(--vp-c-text-2); }
.ip-bar button[aria-selected='true'] { background: var(--vp-c-bg); color: var(--vp-c-text-1); }
.ip-copy { margin-left: auto; color: var(--sap-ink) !important; }
.ip-code pre { margin: 0; padding: 12px 14px; overflow: auto; font: 13px/1.55 var(--vp-font-family-mono); max-height: 360px; }
.ip-more { color: var(--vp-c-text-2); }
.ip-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap: 6px; }
.ip-grid a { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 4px; border-radius: 8px; color: inherit; text-decoration: none; }
.ip-grid a:hover { background: var(--vp-c-bg-alt); }
.ip-grid span { font-size: 12px; color: var(--vp-c-text-2); }
@media (max-width: 640px) { .ip-stage { grid-template-columns: 1fr; } }
</style>
