<script setup lang="ts">
import { withBase } from 'vitepress';
import { groups } from '../data/catalog';
import { data } from '../data/maps.data';
import Signature from './Signature.vue';
import Squares from './Squares.vue';

const guide: [string, string][] = [['Install', 'guide/install'], ['First chart', 'guide/start'], ['Frameworks', 'guide/frameworks'], ['Symfony and Laravel', 'guide/symfony-laravel'], ['CDN', 'guide/cdn'], ['Size and lazy loading', 'guide/size'], ['Colours', 'guide/colours'], ['CSS', 'guide/css'], ['Figures', 'guide/figures'], ['Zoom', 'guide/zoom'], ['Labels and notes', 'guide/labels'], ['Animation', 'guide/animation'], ['Accessibility', 'guide/accessibility'], ['Live data', 'guide/live'], ['Server side', 'guide/server'], ['Maps', 'guide/maps'], ['Dashboards', 'guide/dashboards'], ['Dashboard templates', 'dashboards/'], ['True size of countries', 'maps/true-size'], ['Export', 'guide/export'], ['Your own chart', 'guide/custom'], ['API', 'api'], ['Editor', 'editor'], ['AI assistants', 'ai/'], ['Compare', 'compare/'], ['Roadmap', 'roadmap'], ['Contribute', 'contribute'], ['Logo', 'logo'], ['Changelog', 'changelog']];
</script>

<template>
  <div>
    <header class="sm-head"><Squares :columns="28" :rows="5" /><div class="nv-wide"><Signature class="sm-name" /><h1>Sitemap</h1><p>Every page, for you. Search engines read <a :href="withBase('/sitemap.xml')">sitemap.xml</a>, assistants read <a :href="withBase('/llms.txt')">llms.txt</a>.</p></div></header>
    <div class="nv-wide sm">
      <section><h2>Guide</h2><p><a v-for="[t, p] in guide" :key="p" :href="withBase(`/${p}`)">{{ t }}</a></p></section>
      <section v-for="g in groups" :key="g.id"><h2>{{ g.name }}</h2><p><a v-for="e in g.entries" :key="e.id" :href="withBase(`/charts/${e.id}`)">{{ e.title }}</a></p></section>
      <section><h2>Maps</h2><p><a v-for="m in data.pages" :key="m.slug" :href="withBase(`/maps/${m.slug}`)">{{ m.name }}</a></p></section>
    </div>
  </div>
</template>

<style scoped>
.sm-head { position: relative; overflow: hidden; background: var(--leaf); color: #3fb8a8; padding: 48px 0 40px; }
.sm-head .nv-wide { position: relative; color: #fff; }
.sm-name { max-width: 560px; }
h1 { font-size: 46px; line-height: 1.1; font-weight: 700; margin: 18px 0 8px; }
.sm-head a { color: var(--pollen); text-decoration: underline; }
.sm { padding-bottom: 64px; }
h2 { font-size: 26px; font-weight: 700; margin: 40px 0 10px; }
.sm p { columns: 5 180px; column-gap: 28px; margin: 0; }
.sm p a { display: block; color: var(--sap-ink); break-inside: avoid; padding: 1px 0; }
.sm p a:hover { text-decoration: underline; }
</style>
