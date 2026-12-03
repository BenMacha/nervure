<script setup lang="ts">
// Audience measure (Google Analytics 4), loaded only once the reader says yes. The answer is kept in this
// browser; the « Cookies » link of the footer (#cookies) asks again. Page changes inside the site are
// counted by the enhanced measurement of the stream (browser history events).
import { onMounted, onUnmounted, ref } from 'vue';

const id = 'G-XC8BBZXPK2';
const key = 'nervure-consent';
const open = ref(false);

declare global {
  interface Window { dataLayer?: unknown[] }
}

function stored(): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(value: 'granted' | 'denied') {
  try { localStorage.setItem(key, value); } catch { /* private window: asked again next time */ }
}

let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  // gtag reads its arguments object, as Google writes it
  // eslint-disable-next-line prefer-rest-params
  const gtag = function () { window.dataLayer!.push(arguments); } as (...args: unknown[]) => void;
  gtag('js', new Date());
  gtag('config', id);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(script);
}

function answer(value: 'granted' | 'denied') {
  save(value);
  open.value = false;
  if (value === 'granted') load();
  // Refused after a yes: cookies already set stay until the next visit, the tag is not loaded again
}

function onHash() {
  if (location.hash === '#cookies') {
    open.value = true;
    history.replaceState(null, '', location.pathname + location.search);
  }
}

onMounted(() => {
  const value = stored();
  if (value === 'granted') load();
  else if (value !== 'denied') open.value = true;
  window.addEventListener('hashchange', onHash);
  onHash();
});
onUnmounted(() => window.removeEventListener('hashchange', onHash));
</script>

<template>
  <div v-if="open" class="consent" role="dialog" aria-labelledby="consent-title" aria-live="polite">
    <p><strong id="consent-title">Audience measure.</strong> May we count your visit with Google Analytics? It tells which pages are read, nothing else. No advertising.</p>
    <div class="consent-go">
      <button type="button" class="nv-button" @click="answer('granted')">Accept</button>
      <button type="button" class="nv-button nv-button-plain" @click="answer('denied')">Refuse</button>
    </div>
  </div>
</template>

<style scoped>
.consent { position: fixed; z-index: 100; right: 16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); left: 16px; max-width: 460px; margin-left: auto; display: flex; flex-direction: column; gap: 12px; padding: 16px 18px; border: 1px solid var(--line); border-radius: 10px; background: var(--vp-c-bg); box-shadow: 0 8px 28px rgba(0, 0, 0, .18); font-size: 14px; }
.consent p { margin: 0; line-height: 1.5; color: var(--vp-c-text-2); }
.consent strong { color: var(--vp-c-text-1); }
.consent-go { display: flex; gap: 10px; flex-wrap: wrap; }
</style>
