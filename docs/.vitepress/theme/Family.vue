<script setup lang="ts">
// The nervure family on the home page: each package, what it gives, how to install it, where to read more.
import { withBase } from 'vitepress';
import { onMounted, ref } from 'vue';
import { injectStyles } from '@nervure/icons';
import { NvIcon } from '@nervure/icons/vue';

interface Member { name: string; what: string; install: string; links: [text: string, href: string][]; icons?: string[] }

const members: Member[] = [
  {
    name: 'nervure',
    what: 'The whole family in one package: the charts and the icons, at the version of the same release. nervure/icons, nervure/react…',
    install: 'npm install nervure',
    links: [['What it holds', '/guide/install#the-whole-family-nervure'], ['npm', 'https://www.npmjs.com/package/nervure']],
  },
  {
    name: '@nervure/chart',
    what: 'Charts, maps and diagrams in plain SVG, for JavaScript, React, Vue, Svelte, Angular and HTML.',
    install: 'npm install @nervure/chart',
    links: [['Charts', '/charts/'], ['Guide', '/guide/install'], ['npm', 'https://www.npmjs.com/package/@nervure/chart']],
  },
  {
    name: '@nervure/datetime',
    what: 'A date and time picker: day, range, week, month, quarter, year or hour, in any time zone and language. HTML, web component, React and Vue.',
    install: 'npm install @nervure/datetime',
    links: [['Examples', '/datetime/'], ['Guide', '/datetime/guide'], ['npm', 'https://www.npmjs.com/package/@nervure/datetime']],
  },
  {
    name: '@nervure/icons',
    what: 'Animated SVG icons drawn by hand, mono or two-tone, for HTML, web components, React and Vue.',
    install: 'npm install @nervure/icons',
    links: [['Every icon', '/icons/'], ['Guide', '/icons/guide'], ['npm', 'https://www.npmjs.com/package/@nervure/icons']],
    icons: ['bell', 'heart', 'refresh', 'download', 'wind', 'battery'],
  },
  {
    name: 'nervure/symfony',
    what: 'A Symfony UX bundle: Twig component and function, Stimulus, Turbo, Live Components, chart builder in PHP.',
    install: 'composer require nervure/symfony',
    links: [['Guide', '/guide/symfony-laravel#symfony-nervure-symfony'], ['Packagist', 'https://packagist.org/packages/nervure/symfony'], ['Source', 'https://github.com/nervurejs/symfony']],
  },
  {
    name: 'nervure/laravel',
    what: 'A Blade component and directive for Laravel, with Livewire, and the same chart builder in PHP.',
    install: 'composer require nervure/laravel',
    links: [['Guide', '/guide/symfony-laravel#laravel-nervure-laravel'], ['Packagist', 'https://packagist.org/packages/nervure/laravel'], ['Source', 'https://github.com/nervurejs/laravel']],
  },
];

const copied = ref('');
async function copy(command: string) {
  await navigator.clipboard.writeText(command);
  copied.value = command;
  setTimeout(() => { if (copied.value === command) copied.value = ''; }, 1500);
}
const href = (link: string) => (link.startsWith('http') ? link : withBase(link));
onMounted(() => injectStyles(document));
</script>

<template>
  <section class="nv-wide family" aria-labelledby="family">
    <h2 id="family">The nervure family</h2>
    <p>One look, several packages. Take the one you need, each installs on its own without any dependency, or all of them with <code>npm install nervure</code>.</p>
    <div class="family-grid">
      <article v-for="m in members" :key="m.name" class="family-card">
        <h3><code>{{ m.name }}</code></h3>
        <p v-if="m.icons" class="family-icons" aria-hidden="true">
          <NvIcon v-for="i in m.icons" :key="i" :name="i" :size="28" variant="duo" animate="loop" />
        </p>
        <p>{{ m.what }}</p>
        <button type="button" class="family-cmd" @click="copy(m.install)"><code>{{ m.install }}</code> <span>{{ copied === m.install ? 'copied' : 'copy' }}</span></button>
        <p class="family-links"><a v-for="[text, link] in m.links" :key="text" :href="href(link)">{{ text }}</a></p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.family { padding-top: 72px; padding-bottom: 24px; }
.family h2 { font-size: clamp(28px, 3.4vw, 40px); line-height: 1.1; font-weight: 700; margin: 0 0 12px; }
.family > p { max-width: 54ch; line-height: 1.55; }
.family-links a { color: var(--sap-ink); text-decoration: underline; text-underline-offset: 3px; }
.family-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-top: 28px; }
.family-card { display: flex; flex-direction: column; gap: 10px; padding: 22px; border: 1px solid var(--line); border-radius: 10px; background: var(--vp-c-bg); }
.family-card h3 { margin: 0; font-size: 19px; }
.family-card h3 code { background: none; padding: 0; font-size: inherit; color: var(--vp-c-text-1); }
.family-card p { margin: 0; color: var(--vp-c-text-2); line-height: 1.5; }
.family-icons { display: flex; gap: 12px; color: var(--vp-c-text-1); }
.family-cmd { display: flex; justify-content: space-between; gap: 10px; align-items: center; margin-top: auto; padding: 8px 12px; border-radius: 6px; background: var(--vp-c-bg-soft); font-size: 13px; text-align: left; }
.family-cmd code { background: none; padding: 0; overflow-wrap: anywhere; }
.family-cmd span { color: var(--sap-ink); font-family: 'Caveat', cursive; font-weight: 700; font-size: 19px; }
.family-links { display: flex; flex-wrap: wrap; gap: 6px 16px; }
</style>
