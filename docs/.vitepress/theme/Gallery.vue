<script setup lang="ts">
import { computed, ref } from 'vue';
import { withBase } from 'vitepress';
import { catalog, groups } from '../data/catalog';
import Sample from './Sample.vue';

const search = ref('');
const found = computed(() => { const q = search.value.trim().toLowerCase(); return groups.map((g) => ({ ...g, entries: g.entries.filter((e) => !q || `${e.title} ${e.what} ${e.when} ${e.kind} ${e.family}`.toLowerCase().includes(q)) })).filter((g) => g.entries.length); });
</script>

<template>
  <div class="nv-wide nv-page">
    <h1>{{ catalog.length }} kinds of charts</h1>
    <p class="nv-lead">Each one has its page: what it is for, code you can change and run, every option, and how to use it in your framework. The figures are made up.</p>
    <div class="nv-form"><input v-model="search" type="search" placeholder="Find a chart" aria-label="Find a chart" size="30"><a v-for="g in groups" :key="g.id" :href="`#${g.id}`">{{ g.name }}</a></div>
    <section v-for="g in found" :id="g.id" :key="g.id" class="gallery-group">
      <h2>{{ g.name }}</h2>
      <div class="gallery">
        <article v-for="e in g.entries" :key="e.id"><a :href="withBase(`/charts/${e.id}`)" :aria-label="e.title"><Sample :kind="e.kind" :height="190" /></a><h3><a :href="withBase(`/charts/${e.id}`)">{{ e.title }}</a></h3><p>{{ e.what }}</p><a class="gallery-more" :href="withBase(`/charts/${e.id}`)">See the code</a></article>
      </div>
    </section>
    <p v-if="!found.length">No chart matches. <a href="https://github.com/nervurejs/nervure/issues/new/choose">Ask for it</a>, or <a :href="withBase('/guide/custom')">write your own</a>.</p>
  </div>
</template>

<style scoped>
.gallery-group { scroll-margin-top: 90px; }
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 40px 34px; }
article { min-width: 0; content-visibility: auto; contain-intrinsic-size: 320px; }
h3 { margin: 8px 0 2px; font-size: 18px; font-weight: 700; }
h3 a { color: inherit; text-decoration: none; }
p { margin: 0; color: var(--vp-c-text-2); line-height: 1.45; }
.nv-lead { margin-bottom: 18px; }
.nv-form a, .gallery-more { color: var(--sap-ink); }
.gallery-more { font-family: 'Caveat', cursive; font-weight: 700; font-size: 22px; }
</style>
