import { icon as iconOf, iconSvg as iconSvgOf } from './core.ts';
import { icons, type IconName } from './icons/index.ts';
import type { Category, IconDef, IconOptions } from './types.ts';

export { iconCss, injectStyles, play, reducedMotion, iconTree, toMarkup, timing, ACCENT } from './core.ts';
export { PALETTES, colorsOf } from './palette.ts';
export type { IconNode } from './core.ts';
export type * from './types.ts';
export * from './icons/index.ts';

/** The families, in the order of the documentation. */
export const categories: readonly { readonly id: Category; readonly name: string }[] = [
  { id: 'ui', name: 'Interface' },
  { id: 'text', name: 'Text and editing' },
  { id: 'charts', name: 'Charts and data' },
  { id: 'business', name: 'Business' },
  { id: 'realestate', name: 'Real estate and home' },
  { id: 'facilities', name: 'Building and facilities' },
  { id: 'weather', name: 'Weather and energy' },
  { id: 'transport', name: 'Transport' },
  { id: 'traffic', name: 'Traffic and roads' },
  { id: 'places', name: 'Places and maps' },
  { id: 'communication', name: 'Communication' },
  { id: 'people', name: 'People and gestures' },
  { id: 'workplace', name: 'Workplace and HR' },
  { id: 'education', name: 'Education and science' },
  { id: 'status', name: 'Status' },
  { id: 'files', name: 'Files and documents' },
  { id: 'tools', name: 'Tools and devices' },
  { id: 'dev', name: 'Development' },
  { id: 'infra', name: 'Servers and cloud' },
  { id: 'flow', name: 'Flows and networks' },
  { id: 'commerce', name: 'Shopping and money' },
  { id: 'finance', name: 'Money and crypto' },
  { id: 'health', name: 'Health' },
  { id: 'food', name: 'Food and drink' },
  { id: 'nature', name: 'Nature and animals' },
  { id: 'sport', name: 'Sport and games' },
  { id: 'media', name: 'Media' },
  { id: 'events', name: 'Holidays and events' },
  { id: 'security', name: 'Security' },
];

/** The names of every icon, sorted. */
export const iconNames = Object.keys(icons) as IconName[];

/** An icon by its name, or the icon given. Throws on an unknown name. */
export function resolveIcon(name: IconName | IconDef): IconDef {
  if (typeof name !== 'string') return name;
  const def = (icons as Partial<Record<string, IconDef>>)[name];
  if (!def) throw new Error(`nervure icons: no icon named "${name}"`);
  return def;
}

/** The icon as an `<svg>` element: `icon('bell', { animate: 'hover' })`. */
export const icon = (name: IconName | IconDef, options?: IconOptions, doc?: Document): SVGSVGElement =>
  iconOf(resolveIcon(name), options, doc);

/** The icon as markup, for the server: `iconSvg('bell', { size: 20 })`. */
export const iconSvg = (name: IconName | IconDef, options?: IconOptions): string =>
  iconSvgOf(resolveIcon(name), options);
