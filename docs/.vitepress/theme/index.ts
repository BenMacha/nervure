import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import '@fontsource-variable/familjen-grotesk';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/atkinson-hyperlegible-mono/400.css';
import '@fontsource/caveat/500.css';
import '@fontsource/caveat/700.css';
import { defineAsyncComponent, h } from 'vue';
import './style.css';
import Home from './Home.vue';
import Gallery from './Gallery.vue';
import ChartPage from './ChartPage.vue';
import MapsIndex from './MapsIndex.vue';
import MapPage from './MapPage.vue';
import CodeTabs from './CodeTabs.vue';
import Note from './Note.vue';
import Brand from './Brand.vue';
import Bench from './Bench.vue';
import Sample from './Sample.vue';
import SiteMap from './SiteMap.vue';
import Consent from './Consent.vue';

// What needs a browser is fetched there, when its page opens.
const later = { Plot: () => import('./Plot.vue'), Try: () => import('./Try.vue'), LiveDemo: () => import('./LiveDemo.vue'), Editor: () => import('./Editor.vue'), AnimationBench: () => import('./AnimationBench.vue'), DenseBench: () => import('./DenseBench.vue'), Templates: () => import('./Templates.vue'), TrueSize: () => import('./TrueSize.vue'), FigureDemo: () => import('./FigureDemo.vue'), DashboardDemo: () => import('./DashboardDemo.vue'), IconsGallery: () => import('./IconsGallery.vue'), IconPage: () => import('./IconPage.vue'), DashIcon: () => import('./DashIcon.vue'), DateTimeDemos: () => import('./DateTimeDemos.vue'), DateTimeCode: () => import('./DateTimeCode.vue') };

export default {
  extends: DefaultTheme,
  // The audience banner sits under every page
  Layout: () => h(DefaultTheme.Layout, null, { 'layout-bottom': () => h(Consent) }),
  enhanceApp({ app }) {
    for (const [name, component] of Object.entries({ Home, Gallery, ChartPage, MapsIndex, MapPage, CodeTabs, Note, Brand, Bench, Sample, SiteMap })) app.component(name, component);
    for (const [name, loader] of Object.entries(later)) app.component(name, defineAsyncComponent(loader));
  },
} satisfies Theme;
