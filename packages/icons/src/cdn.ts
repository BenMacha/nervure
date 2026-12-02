// The one-file build: registers <nv-icon> and exposes window.nervureIcons.
import { defineIconElement } from './element.ts';
import { categories, icon, iconCss, iconNames, icons, iconSvg, injectStyles, play } from './index.ts';

defineIconElement();
(globalThis as unknown as { nervureIcons: object }).nervureIcons = {
  icon,
  iconSvg,
  icons,
  iconNames,
  categories,
  iconCss,
  injectStyles,
  play,
};
