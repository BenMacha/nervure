import type { Category, IconDef } from './types.ts';

/**
 * The tints of the colour colouring, by family: outline, accent, area, detail. Saturated mid tones for the
 * strokes, so they read on light and dark pages alike, and a light tint for the areas.
 */
export const PALETTES: Readonly<Record<Category, readonly [string, string, string, string]>> = {
  ui: ['#3b5bdb', '#f08c00', '#c5d4ff', '#e64980'],
  charts: ['#1971c2', '#2a9d8f', '#a5d8ff', '#f59f00'],
  business: ['#5f3dc4', '#2a9d8f', '#d0bfff', '#f08c00'],
  weather: ['#1c7ed6', '#f59f00', '#a5d8ff', '#fa5252'],
  transport: ['#2b8a3e', '#f76707', '#b2f2bb', '#1971c2'],
  communication: ['#0c8599', '#e64980', '#99e9f2', '#fab005'],
  status: ['#2f9e44', '#e03131', '#b2f2bb', '#f59f00'],
  files: ['#364fc7', '#f59f00', '#bac8ff', '#2a9d8f'],
  dev: ['#6741d9', '#12b886', '#d0bfff', '#f76707'],
  commerce: ['#c2255c', '#2a9d8f', '#fcc2d7', '#fab005'],
  health: ['#e03131', '#1098ad', '#ffc9c9', '#37b24d'],
  food: ['#e8590c', '#2f9e44', '#ffd8a8', '#c2255c'],
  nature: ['#2b8a3e', '#b5651d', '#c0eb75', '#fab005'],
  sport: ['#1864ab', '#f03e3e', '#a5d8ff', '#fab005'],
  media: ['#9c36b5', '#f08c00', '#eebefa', '#1c7ed6'],
  security: ['#364fc7', '#f59f00', '#dbe4ff', '#e03131'],
};

/** The four tints of an icon: its own, completed by the palette of its family. */
export const colorsOf = (def: IconDef): readonly string[] => {
  const base = PALETTES[def.category];
  return base.map((c, i) => def.colors?.[i] ?? c);
};
