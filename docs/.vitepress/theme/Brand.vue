<script setup lang="ts">
import { withBase } from 'vitepress';

const files: [file: string, name: string, ground: string][] = [['wordmark', 'Handwritten name with the leaf', '#ffffff'], ['word', 'Handwritten name', '#ffffff'], ['word-white', 'On a dark ground', '#0c3b34'], ['word-black', 'One colour, black', '#ffffff'], ['word-white', 'One colour, white', '#000000'], ['logo', 'The leaf alone', '#ffffff'], ['logo-white', 'The leaf, white', '#0c3b34'], ['logo-black', 'The leaf, black', '#ffffff'], ['favicon', 'Browser icon', '#f1f8f6']];
const colours: [string, string, string][] = [['Leaf', '#0c3b34', 'grounds and text on white'], ['Sap', '#2a9d8f', 'the leaf, the marks'], ['Sap, deep', '#17766b', 'links and buttons'], ['Dew', '#f1f8f6', 'quiet grounds'], ['Pollen', '#edb73b', 'one drop by page'], ['Berry', '#c23b5e', 'errors']];
</script>

<template>
  <div>
    <div class="brand">
      <figure v-for="([file, name, ground], i) in files" :key="i"><div :style="{ background: ground }"><img :src="withBase(`/brand/${file}.svg`)" :alt="name"></div><figcaption>{{ name }} <a :href="withBase(`/brand/${file}.svg`)" :download="`nervure-${file}.svg`">SVG</a></figcaption></figure>
    </div>
    <h2 id="colours">Colours</h2>
    <div class="swatches"><div v-for="[name, hex, use] in colours" :key="hex"><i :style="{ background: hex }" /><b>{{ name }}</b> <code>{{ hex }}</code><span>{{ use }}</span></div></div>
  </div>
</template>

<style scoped>
.brand { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 24px; }
figure { margin: 0; }
figure div { display: grid; place-items: center; height: 150px; border-radius: 6px; box-shadow: inset 0 0 0 1px var(--line); }
img { max-width: 76%; max-height: 82px; }
figcaption { margin-top: 6px; font-size: 15px; }
.swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 18px; }
.swatches i { display: block; height: 64px; border-radius: 6px; box-shadow: inset 0 0 0 1px var(--line); margin-bottom: 6px; }
.swatches span { display: block; font-size: 14px; color: var(--vp-c-text-2); }
</style>
