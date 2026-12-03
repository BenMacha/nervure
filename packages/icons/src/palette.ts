import type { Category, IconDef } from './types.ts';

/**
 * The tints of the colour colouring, by family: outline, accent, area, detail. Saturated mid tones for the
 * strokes, so they read on light and dark pages alike, and a light tint for the areas.
 */
export const PALETTES: Readonly<Record<Category, readonly [string, string, string, string]>> = {
  ui: ['#3b5bdb', '#f08c00', '#c5d4ff', '#e64980'],
  text: ['#495057', '#3b5bdb', '#dee2e6', '#e64980'],
  charts: ['#1971c2', '#2a9d8f', '#a5d8ff', '#f59f00'],
  business: ['#5f3dc4', '#2a9d8f', '#d0bfff', '#f08c00'],
  realestate: ['#c92a2a', '#1971c2', '#ffd8a8', '#2b8a3e'],
  facilities: ['#1c2b4a', '#1098ad', '#c5f6fa', '#f59f00'],
  weather: ['#1c7ed6', '#f59f00', '#a5d8ff', '#fa5252'],
  transport: ['#2b8a3e', '#f76707', '#b2f2bb', '#1971c2'],
  traffic: ['#343a40', '#f59f00', '#ffe066', '#e03131'],
  places: ['#0b7285', '#e03131', '#c3fae8', '#f59f00'],
  communication: ['#0c8599', '#e64980', '#99e9f2', '#fab005'],
  people: ['#3b5bdb', '#f08c00', '#ffe8cc', '#e64980'],
  workplace: ['#1c2b4a', '#e64980', '#ffdeeb', '#fab005'],
  education: ['#1864ab', '#f59f00', '#d0ebff', '#e64980'],
  status: ['#2f9e44', '#e03131', '#b2f2bb', '#f59f00'],
  files: ['#364fc7', '#f59f00', '#bac8ff', '#2a9d8f'],
  tools: ['#495057', '#f76707', '#dee2e6', '#1c7ed6'],
  dev: ['#6741d9', '#12b886', '#d0bfff', '#f76707'],
  infra: ['#1c2b4a', '#12b886', '#c5f6fa', '#f76707'],
  flow: ['#1098ad', '#7048e8', '#c5f6fa', '#f76707'],
  commerce: ['#c2255c', '#2a9d8f', '#fcc2d7', '#fab005'],
  finance: ['#2b8a3e', '#f59f00', '#d3f9d8', '#1971c2'],
  health: ['#e03131', '#1098ad', '#ffc9c9', '#37b24d'],
  food: ['#e8590c', '#2f9e44', '#ffd8a8', '#c2255c'],
  nature: ['#2b8a3e', '#b5651d', '#c0eb75', '#fab005'],
  sport: ['#1864ab', '#f03e3e', '#a5d8ff', '#fab005'],
  media: ['#9c36b5', '#f08c00', '#eebefa', '#1c7ed6'],
  events: ['#c2255c', '#fab005', '#fff3bf', '#7048e8'],
  security: ['#364fc7', '#f59f00', '#dbe4ff', '#e03131'],
};

/** The four tints of an icon: its own, completed by the palette of its family. */
export const colorsOf = (def: IconDef): readonly string[] => {
  const base = PALETTES[def.category];
  return base.map((c, i) => def.colors?.[i] ?? c);
};
