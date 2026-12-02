<script setup lang="ts">
import { computed, ref } from 'vue';
import { withBase } from 'vitepress';
import { sample } from '../../../src/samples';
import { catalog, seedOf } from '../data/catalog';
import { literal } from '../data/code';
import specs from '../data/specs.json';
import CodeTabs from './CodeTabs.vue';
import Note from './Note.vue';
import Runner from './Runner.vue';
import Sample from './Sample.vue';

const props = defineProps<{ id: string }>();
const entry = computed(() => catalog.find((e) => e.id === props.id)!);
const seed = ref(seedOf(entry.value.kind));
const spec = computed(() => sample(entry.value.kind, seed.value));
/** Long made-up data would hide the code: it is asked to the library instead. */
const source = computed(() => { const text = literal(spec.value); return text.length > 2600 ? `sample('${entry.value.kind}', ${seed.value}); // made-up data, look at it with console.log(spec)` : `${text};`; });
const examples = computed(() => [
  { name: 'Basic', note: 'The smallest code that works.', code: `const spec = ${source.value}\n\ncreateChart(host, spec);`, css: '' },
  { name: 'Colours and style', note: 'A palette, a title in the drawing, and CSS on the marks.', code: `const spec = ${source.value}\n\ncreateChart(host, { ...spec, heading: '${entry.value.title}', subheading: 'Made-up figures' }, {\n  theme: { palette: ['#264653', '#e76f51', '#2a9d8f', '#f4a261', '#8ab17d', '#6d597a'], font: 'Georgia, serif' },\n});`, css: `/* Every mark is SVG: style it. */\n[data-part="heading"] { letter-spacing: -0.02em; }\n[data-part="axes"] text { font-style: italic; }\n[data-part="series"] > * { transition: opacity 0.2s; }\n[data-part="series"]:hover > *:not(:hover) { opacity: 0.75; }` },
  { name: 'Animation and export', note: 'Slower, with a bounce, and a menu that saves SVG, PNG and CSV.', code: `const spec = ${source.value}\n\nconst chart = createChart(host, spec, {\n  animation: { speed: 0.6, easing: 'cubic-bezier(.34,1.56,.64,1)' },\n  toolbar: { fileName: '${entry.value.id}', options: { title: '${entry.value.title}', caption: 'Made with nervure' } },\n});\n\nsetTimeout(() => chart.play(), 4000); // plays again` , css: '' },
]);
const on = ref(0);
const near = computed(() => catalog.filter((e) => e.family === entry.value.family && e.id !== props.id).slice(0, 4));
const field = computed(() => (specs as Record<string, string>)[spec.value.type] ?? '');
</script>

<template>
  <div>
    <p class="nv-lead">{{ entry.what }} Good for {{ entry.when.charAt(0).toLowerCase() + entry.when.slice(1) }}</p>
    <div class="examples" role="tablist" aria-label="Examples"><button v-for="(e, i) in examples" :key="e.name" type="button" role="tab" :aria-selected="on === i" @click="on = i">{{ e.name }}</button><button type="button" class="examples-dice" @click="seed = Math.floor(Math.random() * 9999)">New data</button></div>
    <p class="examples-note">{{ examples[on].note }} <Note to="none">change the code, then press Run</Note></p>
    <ClientOnly><Runner :code="examples[on].code" :css="examples[on].css" :height="400" /></ClientOnly>

    <h2 id="framework">In your framework</h2>
    <CodeTabs :spec="spec" />
    <p>Or import this chart alone: <a :href="withBase('/guide/size')">what each import weighs</a>.</p>

    <h2 id="options">Options</h2>
    <p>Beside the fields <a :href="withBase('/api')">shared by every chart</a> (title, format, heading, export…), type <code>{{ spec.type }}</code> takes:</p>
    <div class="language-ts"><pre><code>{{ field }}</code></pre></div>

    <h2 id="style">Style it</h2>
    <ul>
      <li>Colours: <code>theme.palette</code>, <code>chart.setColor(name, colour)</code>, or <code>--nervure-palette</code> in your CSS. <a :href="withBase('/guide/colours')">More</a></li>
      <li>Marks: <code>[data-series="name"]</code>, parts: <code>[data-part="axes"]</code>, <code>legend</code>, <code>series</code>. What you change is kept in exports.</li>
      <li>Movement: <code>animation: false</code> draws at once. <a :href="withBase('/guide/animation')">More</a></li>
      <li>Files: <code>chart.download('png')</code>, <code>svg</code>, <code>csv</code>. <a :href="withBase('/guide/export')">More</a></li>
    </ul>

    <h2 id="near">Close to it</h2>
    <div class="near"><a v-for="e in near" :key="e.id" :href="withBase(`/charts/${e.id}`)"><Sample :kind="e.kind" :height="150" /><span>{{ e.title }}</span></a></div>
  </div>
</template>

<style scoped>
.examples { display: flex; flex-wrap: wrap; gap: 4px; margin: 20px 0 6px; border-bottom: 1px solid var(--line); }
.examples button { padding: 8px 14px; color: var(--vp-c-text-2); border-bottom: 2px solid transparent; margin-bottom: -1px; }
.examples button[aria-selected='true'] { color: var(--vp-c-text-1); border-color: var(--sap); font-weight: 700; }
.examples .examples-dice { margin-left: auto; color: var(--sap-ink); }
.examples-note { display: flex; flex-wrap: wrap; gap: 4px 20px; align-items: baseline; margin: 10px 0 0 !important; }
.near { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 24px; }
.near a { color: inherit !important; text-decoration: none !important; min-width: 0; }
.near span { font-family: 'Caveat', cursive; font-weight: 700; font-size: 22px; color: var(--sap-ink); }
</style>
