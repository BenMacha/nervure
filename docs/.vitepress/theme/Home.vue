<script setup lang="ts">
import { withBase } from 'vitepress';
import { catalog, groups } from '../data/catalog';
import bench from '../data/bench.json';
import AnimationBench from './AnimationBench.vue';
import Family from './Family.vue';
import Globe from './Globe.vue';
import LiveDemo from './LiveDemo.vue';
import Note from './Note.vue';
import Sample from './Sample.vue';
import Signature from './Signature.vue';
import Squares from './Squares.vue';
import HeroLeaf from './HeroLeaf.vue';
import { onMounted, ref } from 'vue';
import { iconNames, injectStyles } from '@nervure/icons';
import { NvIcon } from '@nervure/icons/vue';

const wall: [kind: string, w: number, h: number][] = [['candlestick', 7, 2], ['sunburst', 5, 2], ['pipeline', 5, 2], ['stream', 7, 2], ['chord', 4, 2], ['bars3d', 4, 2], ['flowchart', 4, 2], ['bump', 6, 2], ['hexmap', 6, 2]];
const titleOf = (kind: string) => catalog.find((e) => e.kind === kind)!;
const copied = ref(false); const command = 'npm install nervure';
// A strip of icons under the title, in colour, each with its own motion
const strip = ['bell', 'heart', 'cloud-sync', 'server', 'terminal', 'house', 'key', 'rocket', 'chart-line', 'wallet', 'sun', 'bicycle', 'stethoscope', 'map-pin', 'calendar', 'sparkles'].filter((n) => (iconNames as readonly string[]).includes(n));
onMounted(() => injectStyles(document));
async function copy() { await navigator.clipboard.writeText(command); copied.value = true; setTimeout(() => { copied.value = false; }, 1500); }
const frameworks = ['React', 'Next.js', 'Vue', 'Nuxt', 'Svelte', 'SvelteKit', 'Angular', 'Solid', 'Astro', 'Remix', 'Symfony UX', 'Turbo', 'Laravel', 'Livewire', 'Rails', 'plain HTML'];
const size = (name: string) => Math.round(bench.bundles.find((b) => b.name === name)!.gzip / 1024);
</script>

<template>
  <div class="home">
    <section class="hero">
      <Squares />
      <HeroLeaf />
      <div class="hero-in">
        <Signature class="hero-name" />
        <h1>Charts, icons and diagrams in plain SVG</h1>
        <p>One family, no dependency: {{ catalog.length }} kinds of charts, maps and dashboards, {{ iconNames.length }} animated icons in one, two or many colours, and packages for Symfony and Laravel.</p>
        <div class="hero-go">
          <a class="nv-button" :href="withBase('/charts/')">See the charts</a>
          <a class="nv-button" :href="withBase('/icons/')">See the icons</a>
          <a class="nv-button nv-button-plain" :href="withBase('/editor')">Open the editor</a>
          <button type="button" class="hero-npm" @click="copy"><code>{{ command }}</code> <span>{{ copied ? 'copied' : 'copy' }}</span></button>
        </div>
      </div>
    </section>

    <section class="nv-wide strip" aria-labelledby="strip">
      <h2 id="strip">{{ iconNames.length }} animated icons</h2>
      <p>Drawn by hand, mono, two-tone or in colour, each with a motion of its own. For HTML, React and Vue: <code>npm install @nervure/icons</code>.</p>
      <div class="strip-row">
        <a v-for="n in strip" :key="n" :href="withBase(`/icons/${n}`)" :title="n" class="nv-icon-trigger"><NvIcon :name="n" :size="40" variant="color" animate="loop" /></a>
      </div>
      <p><a :href="withBase('/icons/')">Every icon</a> · <a :href="withBase('/icons/guide')">Guide</a> · <a :href="withBase('/icons/compare/')">Compared with other icon sets</a></p>
    </section>

    <section class="nv-wide dates" aria-labelledby="dates">
      <div>
        <h2 id="dates">A date picker for every calendar habit</h2>
        <p>One day, a range, a week, a month, a quarter or an hour, in any time zone and in {{ 28 }} languages, right to left too. No dependency, your CSS, your colours: <code>npm install @nervure/datetime</code>.</p>
        <p><a :href="withBase('/datetime/')">Every example</a> · <a :href="withBase('/datetime/period-picker')">The period block</a> · <a :href="withBase('/datetime/guide')">Guide</a></p>
      </div>
      <ClientOnly><DateTimeDemos only="period" /></ClientOnly>
    </section>

    <section class="nv-wide wall" aria-labelledby="wall">
      <div class="wall-head"><h2 id="wall">Drawn on this page, right now</h2><Note to="down">hover, click the legends</Note></div>
      <div class="wall-grid">
        <a v-for="[kind, w, h] in wall" :key="kind" class="wall-cell" :style="{ '--w': w, '--h': h }" :href="withBase(`/charts/${titleOf(kind).id}`)"><Sample :kind="kind" :height="250" /><span>{{ titleOf(kind).title }}</span></a>
      </div>
      <p class="wall-more"><template v-for="(g, i) in groups" :key="g.id"><a :href="withBase(`/charts/#${g.id}`)">{{ g.name }} <sup>{{ g.entries.length }}</sup></a>{{ i < groups.length - 1 ? ', ' : '' }}</template></p>
    </section>

    <section class="live"><div class="nv-wide live-in">
      <div><h2>Follows your data</h2><p>Call an API every second, or listen to a stream. When the server goes away nervure waits, tries again, and draws only the last message.</p><p><a :href="withBase('/guide/live')">Live data guide</a></p><Note to="right">made up in your browser</Note></div>
      <LiveDemo kind="price" />
    </div></section>

    <section class="nv-wide split" aria-labelledby="anim"><div><h2 id="anim">Moves as you say, or not at all</h2><p>Speed, easing, order, and when to start. Off for people who ask for less motion.</p></div><AnimationBench /></section>

    <section class="earth"><div class="nv-wide split earth-in"><div><h2>Every country, down to its regions</h2><p>World, continents, {{ 239 }} countries, French municipalities. Put figures on them, zoom, turn the globe.</p><p><a :href="withBase('/maps/')">All the maps</a></p><Note to="right">drag me</Note></div><Globe /></div></section>

    <section class="nv-wide words" aria-labelledby="fw"><h2 id="fw">At home in your framework</h2><p class="words-list"><template v-for="(f, i) in frameworks" :key="f"><a :href="withBase('/guide/frameworks')">{{ f }}</a>{{ i < frameworks.length - 1 ? ', ' : '' }}</template></p></section>

    <section class="nv-wide split weight" aria-labelledby="w"><div><h2 id="w">You ship what you draw</h2><p>Import one chart and the rest stays out of your bundle. Or let nervure fetch each type the first time it is drawn.</p><p><a :href="withBase('/guide/size')">Measures</a></p></div>
      <dl><div><dt>One chart</dt><dd><b>{{ size('One chart: gauge') }} kB</b></dd></div><div><dt>Lines and bars</dt><dd><b>{{ size('Lines and bars') }} kB</b></dd></div><div><dt>All of them</dt><dd><b>{{ size('Every chart') }} kB</b></dd></div></dl>
    </section>

    <Family />

    <section class="nv-wide used" aria-labelledby="used"><h2 id="used">Used by</h2><p class="used-logos"><a href="https://pepprio.com" aria-label="Pepprio"><img :src="withBase('/used-by/pepprio.svg')" alt="" height="44">Pepprio</a><a href="https://pignelle.com" aria-label="Pignelle"><img class="used-light" :src="withBase('/used-by/pignelle.svg')" alt="Pignelle" height="44"><img class="used-dark" :src="withBase('/used-by/pignelle-clair.svg')" alt="Pignelle" height="44"></a></p><p class="used-note">They use nervure in their products and pay for the time it takes. <a href="https://github.com/nervurejs/nervure#sponsors">Sponsors</a></p></section>

    <section class="nv-wide end"><Note to="none">free, MIT, open to your ideas</Note><p><a class="nv-button" :href="withBase('/guide/install')">Get started</a> <a href="https://github.com/nervurejs/nervure">Source on GitHub</a> <a :href="withBase('/compare/')">Compare with other libraries</a></p></section>
  </div>
</template>

<style scoped>
.home .used { text-align: center; padding-block: 24px; }
.home .used p { max-width: none; margin-inline: auto; }
.home .used-logos { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 48px; margin: 14px 0; }
.home .used-logos a { display: inline-flex; align-items: center; gap: 10px; text-decoration: none !important; color: var(--vp-c-text-1) !important; font-family: 'Familjen Grotesk Variable', sans-serif; font-size: 26px; font-weight: 700; }
.home .used-logos img { height: 44px; width: auto; }
.home .used-note { color: var(--vp-c-text-2); font-size: 14px; }
.home h2 { font-size: clamp(28px, 3.4vw, 40px); line-height: 1.1; font-weight: 700; margin: 0 0 12px; }
.home p { max-width: 54ch; line-height: 1.55; }
.home section a:not(.nv-button):not(.wall-cell) { color: var(--sap-ink); text-decoration: underline; text-underline-offset: 3px; }
.hero { position: relative; background: var(--leaf); color: #3fb8a8; overflow: hidden; }
.hero-in { position: relative; max-width: 1280px; margin: 0 auto; padding: clamp(40px, 7vw, 92px) 24px clamp(48px, 7vw, 88px); color: #fff; pointer-events: none; }
.hero-in > * { pointer-events: auto; }
.hero-name { max-width: 1040px; color: #fff; pointer-events: none; }
.hero h1 { margin: clamp(22px, 4vw, 44px) 0 12px; max-width: 18ch; font-size: clamp(34px, 5.2vw, 62px); line-height: 1.02; font-weight: 700; }
.hero p { font-size: 19px; color: #d4ebe5; }
.hero-go { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; margin-top: 28px; }
.hero .nv-button:not(.nv-button-plain) { background: var(--pollen); color: #1c1a10 !important; }
.hero-npm { display: inline-flex; gap: 14px; padding: 10px 16px; border-radius: 6px; background: rgba(255, 255, 255, .1); color: #fff; font-size: 14px; }
.hero-npm span { color: var(--pollen); font-family: 'Caveat', cursive; font-weight: 700; font-size: 21px; }
.strip { padding-top: 56px; }
.dates { padding-top: 56px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.dates :deep(.dt-demos) { margin: 8px 0 0; }
.dates :deep(.dt-card) { border: 0; padding: 0; }
.dates :deep(.dt-card header) { display: none; }
.strip-row { display: flex; flex-wrap: wrap; gap: 18px 26px; margin: 18px 0 14px; }
.strip-row a { display: inline-flex; color: var(--vp-c-text-1); }
.wall { padding-top: 72px; padding-bottom: 72px; }
.wall-head { display: flex; flex-wrap: wrap; gap: 8px 40px; align-items: flex-end; margin-bottom: 26px; }
.wall-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 40px 34px; }
.wall-cell { grid-column: span var(--w); min-width: 0; color: inherit; text-decoration: none; }
.wall-cell span { display: inline-block; margin-top: 6px; font-family: 'Caveat', cursive; font-weight: 700; font-size: 23px; color: var(--sap-ink); }
.wall-cell:hover span { text-decoration: underline; text-underline-offset: 4px; }
.home .wall-more { max-width: none; margin-top: 44px; font-size: 18px; }
.live { background: var(--dew); }
.live-in, .split { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 32px 64px; align-items: center; padding-top: 72px; padding-bottom: 72px; }
.earth { background: var(--leaf); color: #e6f3f0; }
.home .earth a:not(.nv-button) { color: #9be3d8; }
.earth :deep(.note) { color: var(--pollen); }
.earth-in { --nervure-grid: #1d574d; --nervure-halo: #0c3b34; --nervure-surface: #0c3b34; --nervure-strong: #fff; --nervure-label: #d4ebe5; --nervure-muted: #8fc2b7; }
.words { padding-top: 72px; }
.home .words-list { max-width: none; font-family: 'Familjen Grotesk Variable', sans-serif; font-size: clamp(24px, 3.2vw, 38px); line-height: 1.3; }
.home .words-list a:not(.nv-button) { color: inherit; text-decoration-thickness: 1px; text-decoration-color: var(--sap); }
.weight dl { margin: 0; }
.weight dl div { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid var(--line); padding: 12px 0; font-size: 18px; }
.weight dd { margin: 0; font-size: 30px; font-family: 'Familjen Grotesk Variable', sans-serif; }
.end { padding-top: 24px; padding-bottom: 88px; }
.end p { display: flex; flex-wrap: wrap; gap: 14px 28px; align-items: center; margin-top: 16px; max-width: none; }
@media (max-width: 860px) { .wall-cell { grid-column: span 12; } .live-in, .split { grid-template-columns: minmax(0, 1fr); } }
</style>

<style>
/* Logo clair ou sombre selon le thème du site (hors du style scoped : la classe .dark est posée sur <html>). */
.used-dark { display: none; }
.dark .used-light { display: none; }
.dark .used-dark { display: inline; }
</style>
