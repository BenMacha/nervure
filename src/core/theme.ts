import type { Theme, ThemeInput } from '../types.ts';

const PALETTE = ['#30466b', '#d1495b', '#2a9d8f', '#e9b44c', '#7a5195', '#4f9dde', '#b8b4ad', '#7cb342'];

export const LIGHT: Theme = {
  strong: '#111827',
  label: '#374151',
  muted: '#6b7280',
  grid: '#e5e7eb',
  halo: '#ffffff',
  surface: '#ffffff',
  font: 'system-ui, sans-serif',
  palette: PALETTE,
};
export const DARK: Theme = {
  strong: '#f3f4f6',
  label: '#d1d5db',
  muted: '#9ca3af',
  grid: '#33383f',
  halo: '#17191d',
  surface: '#17191d',
  font: 'system-ui, sans-serif',
  palette: ['#7aa2d6', '#e7808d', '#5cc7ba', '#f0c674', '#b48ad0', '#7fc1f0', '#c9c5be', '#a5d678'],
};

export const prefersDark = (): MediaQueryList | null =>
  typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;

const FIELDS = ['strong', 'label', 'muted', 'grid', 'halo', 'surface', 'font'] as const;

/** `--nervure-label`, `--nervure-palette`… set by a stylesheet on the host or above it. */
export function cssTheme(host: Element): Partial<Theme> {
  if (typeof getComputedStyle !== 'function') return {};
  const css = getComputedStyle(host);
  const read = (name: string) => css.getPropertyValue(`--nervure-${name}`).trim();
  const found: Partial<Theme> = {};
  for (const field of FIELDS) {
    const value = read(field);
    if (value) found[field] = value;
  }
  // Commas inside rgb() or hsl() do not separate colours.
  const palette = read('palette')
    .split(/,(?![^(]*\))/)
    .map((x) => x.trim())
    .filter(Boolean);
  if (palette.length) found.palette = palette;
  return found;
}

/** Order: named theme, then the stylesheet, then the object given by the caller. */
export function resolveTheme(host: Element, input: ThemeInput | undefined): Theme {
  const dark = input === 'dark' || (input === 'auto' && prefersDark()?.matches);
  return { ...(dark ? DARK : LIGHT), ...cssTheme(host), ...(typeof input === 'object' ? input : {}) };
}
