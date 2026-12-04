<script setup lang="ts">
import { withBase } from 'vitepress';
import { groups } from '../data/catalog';
import { data } from '../data/maps.data';
import Signature from './Signature.vue';
import Squares from './Squares.vue';
import { categories as iconFamilies, icons as iconSet } from '@nervure/icons';
import { dateUses } from '../../datetime/uses';

type Link = [text: string, path: string];
// The packages of the family, outside the site
const family: Link[] = [
  ['@nervure/chart on npm', 'https://www.npmjs.com/package/@nervure/chart'],
  ['nervure on npm, the whole family', 'https://www.npmjs.com/package/nervure'],
  ['@nervure/icons on npm', 'https://www.npmjs.com/package/@nervure/icons'],
  ['@nervure/datetime on npm', 'https://www.npmjs.com/package/@nervure/datetime'],
  ['nervure/symfony on Packagist', 'https://packagist.org/packages/nervure/symfony'],
  ['nervure/laravel on Packagist', 'https://packagist.org/packages/nervure/laravel'],
  ['Source of nervure and the icons', 'https://github.com/nervurejs/nervure'],
  ['Source of nervure/symfony', 'https://github.com/nervurejs/symfony'],
  ['Source of nervure/laravel', 'https://github.com/nervurejs/laravel'],
  ['Releases', 'https://github.com/nervurejs/nervure/releases'],
  ['The nervurejs organisation', 'https://github.com/nervurejs'],
];
const icons: Link[] = [['Every icon', 'icons/'], ['Icons guide', 'icons/guide'], ['Icon sets compared', 'icons/compare/'], ...['lucide', 'heroicons', 'font-awesome', 'material-symbols', 'phosphor', 'tabler', 'lordicon', 'useanimations'].map((c): Link => [`Icons: nervure or ${c.replace('-', ' ')}`, `icons/compare/${c}`])];
const iconPages = iconFamilies.map((f) => ({ name: f.name, links: Object.values(iconSet).filter((i) => i.category === f.id).map((i): Link => [i.name, `icons/${i.name}`]) }));
const start: Link[] = [['Home', ''], ['Install', 'guide/install'], ['First chart', 'guide/start'], ['Frameworks', 'guide/frameworks'], ['Symfony and Laravel', 'guide/symfony-laravel'], ['CDN and plain HTML', 'guide/cdn'], ['Size and lazy loading', 'guide/size']];
const look: Link[] = [['Colours', 'guide/colours'], ['CSS', 'guide/css'], ['Figures', 'guide/figures'], ['Zoom', 'guide/zoom'], ['Labels and notes', 'guide/labels'], ['Series and bars', 'guide/series'], ['Axes', 'guide/axes'], ['Lines, gaps and segments', 'guide/lines'], ['Animation', 'guide/animation'], ['Accessibility', 'guide/accessibility']];
const dataGuides: Link[] = [['Live data', 'guide/live'], ['Time axis', 'guide/time'], ['Linked charts', 'guide/linked'], ['Events', 'guide/events'], ['Tooltip', 'guide/tooltip'], ['Legend', 'guide/legend'], ['Plugins', 'guide/plugins'], ['Server side', 'guide/server'], ['Mermaid', 'guide/mermaid'], ['3D charts', 'guide/3d'], ['Theme charts', 'guide/themes'], ['Maps', 'guide/maps'], ['Dashboards', 'guide/dashboards'], ['Export', 'guide/export'], ['Your own chart', 'guide/custom']];
const dashboards: Link[] = [['Dashboard templates', 'dashboards/'], ['Business', 'dashboards/business'], ['Education', 'dashboards/education'], ['Finance', 'dashboards/finance'], ['Health', 'dashboards/health'], ['Logistics', 'dashboards/logistics'], ['Real estate', 'dashboards/real-estate'], ['Restaurant', 'dashboards/restaurant'], ['Sport', 'dashboards/sport']];
const ai: Link[] = [['AI assistants', 'ai/'], ['Claude', 'ai/claude'], ['ChatGPT and Codex', 'ai/chatgpt'], ['Gemini', 'ai/gemini'], ['VS Code and Copilot', 'ai/copilot'], ['Cursor, Windsurf, Zed, JetBrains', 'ai/editors'], ['Perplexity', 'ai/perplexity'], ['OpenCode and others', 'ai/open'], ['llms.txt', 'llms.txt'], ['llms-full.txt', 'llms-full.txt']];
const compare: Link[] = [['Compare', 'compare/'], ['amCharts', 'compare/amcharts'], ['ApexCharts', 'compare/apexcharts'], ['Chart.js', 'compare/chartjs'], ['ECharts', 'compare/echarts'], ['Highcharts', 'compare/highcharts'], ['Recharts', 'compare/recharts']];
const project: Link[] = [['Editor', 'editor'], ['API', 'api'], ['Roadmap', 'roadmap'], ['Contribute', 'contribute'], ['Logo', 'logo'], ['Changelog', 'changelog'], ['sitemap.xml', 'sitemap.xml']];
const sections: [title: string, links: Link[]][] = [['Start', start], ['Icons', icons], ['Dates', [['Date and time picker, examples', 'datetime/'], ['Date and time picker, guide', 'datetime/guide'], ['Date pickers compared', 'datetime/compare'], ...dateUses.map((u): Link => [u.title, `datetime/${u.slug}`])]], ['Look', look], ['Data', dataGuides], ['Dashboards', dashboards], ['AI assistants', ai], ['Compare', compare], ['Project', project]];
</script>

<template>
  <div>
    <header class="sm-head"><Squares :columns="28" :rows="5" /><div class="nv-wide"><Signature class="sm-name" /><h1>Sitemap</h1><p>Every page, for you. Search engines read <a :href="withBase('/sitemap.xml')">sitemap.xml</a>, assistants read <a :href="withBase('/llms.txt')">llms.txt</a>.</p></div></header>
    <div class="nv-wide sm">
      <section><h2>The nervure family</h2><p><a v-for="[t, p] in family" :key="p" :href="p">{{ t }}</a></p></section>
      <section v-for="[title, links] in sections" :key="title"><h2>{{ title }}</h2><p><a v-for="[t, p] in links" :key="p" :href="withBase(`/${p}`)">{{ t }}</a></p></section>
      <h2 class="sm-group">Icons, one page each</h2>
      <section v-for="f in iconPages" :key="f.name"><h2>{{ f.name }}</h2><p><a v-for="[t, p] in f.links" :key="p" :href="withBase(`/${p}`)">{{ t }}</a></p></section>
      <h2 class="sm-group">Charts</h2>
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
.sm-group { font-size: 34px; margin-top: 56px; }
h2 { font-size: 26px; font-weight: 700; margin: 40px 0 10px; }
.sm p { columns: 5 180px; column-gap: 28px; margin: 0; }
.sm p a { display: block; color: var(--sap-ink); break-inside: avoid; padding: 1px 0; }
.sm p a:hover { text-decoration: underline; }
</style>
