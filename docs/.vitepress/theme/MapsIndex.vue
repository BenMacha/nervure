<script setup lang="ts">
import { computed, ref } from 'vue';
import { withBase } from 'vitepress';
import { data } from '../data/maps.data';
import Globe from './Globe.vue';

const search = ref('');
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const list = computed(() => { const q = plain(search.value.trim()); return data.pages.filter((p) => !q || plain(`${p.title} ${p.name} ${p.name_fr} ${p.name_ar} ${p.code}`).includes(q)); });
const by = (kind: string) => list.value.filter((p) => p.kind === kind);
const continents = computed(() => [...new Set(data.pages.filter((p) => p.kind === 'country').map((p) => p.continent))].sort());
</script>

<template>
  <div class="nv-wide nv-page">
    <div class="maps-head"><div>
      <h1>Maps of every country</h1>
      <p class="nv-lead">SVG maps of the world, of each continent, of {{ data.pages.filter((p) => p.kind === 'country').length }} countries with their regions, and of French departments and municipalities. Put your figures on them, or save them as SVG and PNG.</p>
      <div class="nv-form"><input v-model="search" type="search" size="32" placeholder="Find a country, in English, French or Arabic" aria-label="Find a map"></div>
    </div><Globe class="maps-globe" /></div>
    <section v-if="by('world').length"><h2>World and continents</h2><p class="maps-list"><a :href="withBase('/maps/true-size')">True size of countries</a><a v-for="p in [...by('world'), ...by('continent')]" :key="p.slug" :href="withBase(`/maps/${p.slug}`)">{{ p.name }}</a></p></section>
    <template v-for="c in continents" :key="c"><section v-if="by('country').some((p) => p.continent === c)"><h2>{{ c }}</h2><p class="maps-list"><a v-for="p in by('country').filter((x) => x.continent === c)" :key="p.slug" :href="withBase(`/maps/${p.slug}`)">{{ p.name }} <small lang="ar" dir="rtl">{{ p.name_ar }}</small></a></p></section></template>
    <section v-if="by('france').length"><h2>France and Tunisia in detail</h2><p class="maps-list"><a v-for="p in by('france')" :key="p.slug" :href="withBase(`/maps/${p.slug}`)">{{ p.name }}</a></p></section>
  </div>
</template>

<style scoped>
.maps-head { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px 48px; align-items: center; }
.maps-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 6px 24px; margin: 0; }
.maps-list a { color: var(--sap-ink); }
small { color: var(--vp-c-text-2); }
@media (max-width: 860px) { .maps-head { grid-template-columns: minmax(0, 1fr); } }
</style>
