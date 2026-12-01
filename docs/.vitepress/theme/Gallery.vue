<script setup lang="ts">
import { withBase } from 'vitepress';
import { examples } from './examples';
</script>

<template>
  <div class="nv-grid">
    <a v-for="e in examples" :key="e.id" :href="withBase(`/charts/${e.id}`)"><h3>{{ e.title }}</h3><Demo :spec="e.variants[0].spec" :height="200" /></a>
  </div>
</template>
