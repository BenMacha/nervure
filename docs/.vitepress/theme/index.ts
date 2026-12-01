import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import Demo from './Demo.vue';
import Example from './Example.vue';
import LiveDemo from './LiveDemo.vue';
import Playground from './Playground.vue';
import Gallery from './Gallery.vue';
import './style.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Demo', Demo).component('Example', Example).component('LiveDemo', LiveDemo).component('Playground', Playground).component('Gallery', Gallery);
  },
} satisfies Theme;
