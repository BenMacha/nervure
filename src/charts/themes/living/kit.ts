// What the charts of everyday life share: colours of good and bad, dates, money and the icons of travel.
import { text, type Ctx } from '../../../core/context.ts';
import { nextId, svgEl } from '../../../core/dom.ts';

export const GOOD = '#2a9d8f';
export const FAIR = '#8cc152';
export const WATCH = '#e9b44c';
export const HIGH = '#f08c3c';
export const BAD = '#d1495b';
export const BLUE = '#4f9dde';
export const VIOLET = '#8e6bbf';

export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
export const fin = (v: number | null | undefined, or = 0): number => (v != null && Number.isFinite(v) ? v : or);
export const sum = (list: number[]): number => list.reduce((a, b) => a + b, 0);

/** Days since 1970 of `2026-03-01`; null when unreadable. */
export function day(v: string | undefined): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v ?? '');
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000 : null;
}
/** `3 Mar` from a day number. */
export const dayName = (c: Ctx, d: number): string =>
  new Intl.DateTimeFormat(c.locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(d * 86400000));
/** Ticks on round days (1, 2, 7, 14, 30…) that fit in `width`. */
export function dayTicks(d0: number, d1: number, width: number): number[] {
  const step = [1, 2, 7, 14, 30, 61, 91, 182, 365].find((s) => width / Math.max(1, (d1 - d0) / s) > 62) ?? 730;
  const out: number[] = [];
  for (let t = Math.ceil(d0 / step) * step; t <= d1 + 1e-9 && out.length < 40; t += step) out.push(t);
  return out;
}

/** A share written with the locale: `12.5 %`. */
export const pc = (c: Ctx, v: number, digits = 1): string =>
  `${new Intl.NumberFormat(c.locale, { maximumFractionDigits: digits }).format(v)} %`;
/** `+3.2 %` or `−1.4 %`. */
export const signed = (c: Ctx, v: number, digits = 1): string =>
  `${v > 0 ? '+' : v < 0 ? '−' : ''}${pc(c, Math.abs(v), digits)}`;
/** A rounded number with the locale. */
export const num = (c: Ctx, v: number, digits = 0): string =>
  new Intl.NumberFormat(c.locale, { maximumFractionDigits: digits }).format(v);

/** Text that the pointer goes through, with an outline that reads on any ground. */
export function halo(c: Ctx, t: SVGTextElement): SVGTextElement {
  t.setAttribute('paint-order', 'stroke');
  t.setAttribute('stroke', c.theme.surface);
  t.setAttribute('stroke-width', '3');
  t.setAttribute('stroke-linejoin', 'round');
  t.setAttribute('pointer-events', 'none');
  return t;
}
export const label = (...args: Parameters<typeof text>): SVGTextElement => {
  const t = text(...args);
  t.setAttribute('pointer-events', 'none');
  return t;
};
/** A dash when there is nothing to draw. */
export function nothing(c: Ctx): void {
  text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
}

// Icons in a box of 24 around their centre, drawn with round strokes.
const ICONS: Record<string, string> = {
  walk: 'M1-9.5A1.6 1.6 0 1 0 1.01-9.5ZM-1-5L3-4L4 0M-1-5L-2 2L-5 9M-2 2L2 5L3 9M-1-5L-4-1',
  bike: 'M-5 4m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5 4m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M-5 4L-1-4H4L5 4M-1-4L-2-7H-4M4-4L3-7H6',
  scooter: 'M-6 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M7 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M-3 6H5L3-9H0',
  bus: 'M-7-9H7Q9-9 9-7V5H-9V-7Q-9-9-7-9ZM-9-1H9M-6 5V8M6 5V8M-5 2H-4M4 2H5',
  tram: 'M-6-7H6Q8-7 8-5V6H-8V-5Q-8-7-6-7ZM-8 0H8M-4-7L-2-10H2L4-7M-5 9L-3 6M5 9L3 6M-4 3H-3M3 3H4',
  metro: 'M0-9A9 9 0 1 1 0 9A9 9 0 1 1 0-9ZM-5 5V-5L0 1L5-5V5',
  train: 'M-6-9H6Q8-9 8-6V4Q8 6 6 6H-6Q-8 6-8 4V-6Q-8-9-6-9ZM-8-2H8M-3 2H-2M2 2H3M-5 9L-3 6M5 9L3 6',
  car: 'M-9 4V-1L-6-6H6L9-1V4ZM-6 4V7M6 4V7M-9-1H9M-6 1.5H-5M5 1.5H6',
  carpool: 'M-9 6V1L-6-4H6L9 1V6ZM-6 6V9M6 6V9M-9 1H9M-3-7A1.5 1.5 0 1 0-2.99-7ZM3-7A1.5 1.5 0 1 0 3.01-7Z',
  plane: 'M0-10Q2-10 2-7V-2L10 3V5L2 2V7L5 9V10L0 9L-5 10V9L-2 7V2L-10 5V3L-2-2V-7Q-2-10 0-10Z',
  wait: 'M0-9A9 9 0 1 1 0 9A9 9 0 1 1 0-9ZM0-5V0L4 3',
  park: 'M-8-9H8V9H-8ZM-3 6V-5H2A3 3 0 0 1 2 1H-3',
  drive: 'M-9 4V-1L-6-6H6L9-1V4ZM-6 4V7M6 4V7M-9-1H9M-6 1.5H-5M5 1.5H6',
  ride: 'M-7-9H7Q9-9 9-7V5H-9V-7Q-9-9-7-9ZM-9-1H9M-6 5V8M6 5V8M-5 2H-4M4 2H5',
  wrench: 'M6-9A5 5 0 0 0 1-3L-8 6A2 2 0 0 0-5 9L4 0A5 5 0 0 0 9-6L6-3L3-4L2-7Z',
  tyre: 'M0-9A9 9 0 1 1 0 9A9 9 0 1 1 0-9ZM0-4A4 4 0 1 1 0 4A4 4 0 1 1 0-4ZM0-9V-4M0 4V9M-9 0H-4M4 0H9',
  brake: 'M0-9A9 9 0 1 1 0 9A9 9 0 1 1 0-9ZM0-3A3 3 0 1 1 0 3A3 3 0 1 1 0-3ZM-6-6Q-9 0-6 6',
  check: 'M-8 0L-3 6L8-6',
  bolt: 'M2-10L-6 2H0L-2 10L6-2H0Z',
  fuel: 'M-7 9V-8Q-7-9-6-9H2Q3-9 3-8V9M-9 9H5M-5-6H1V-1H-5ZM3-3H6V5Q6 7 8 7Q9 7 9 5V-4L6-7',
  temp: 'M-2-9A2 2 0 0 1 2-9V3A4 4 0 1 1-2 3ZM0 2V6',
};
const FILLED = new Set(['bolt', 'plane']);
/** An icon of `size` pixels centred on x, y. */
export function icon(parent: Element, name: string, x: number, y: number, size: number, color: string): SVGPathElement {
  const filled = FILLED.has(name);
  return svgEl(
    'path',
    {
      d: ICONS[name] ?? ICONS.walk,
      transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size / 24).toFixed(3)})`,
      fill: filled ? color : 'none',
      stroke: filled ? 'none' : color,
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'pointer-events': 'none',
    },
    parent,
  );
}

/** Colours and names of the ways of travelling. */
export const MODES: Record<string, [name: string, color: string]> = {
  walk: ['Walking', '#5cb85c'],
  bike: ['Cycling', '#2a9d8f'],
  scooter: ['Scooter', '#7fc1c9'],
  bus: ['Bus', '#e9b44c'],
  tram: ['Tram', '#f08c3c'],
  metro: ['Metro', '#4f9dde'],
  train: ['Train', '#3d6fb6'],
  car: ['Car', '#8a94a6'],
  carpool: ['Car sharing', '#b48ad0'],
  plane: ['Plane', '#d1495b'],
};

/** A small rounded tag with a text, centred on x; returns its width. */
export function tag(
  c: Ctx,
  parent: Element,
  x: number,
  y: number,
  s: string,
  fill: string,
  ink: string,
  size = 11,
): SVGGElement {
  const g = svgEl('g', {}, parent);
  const w = s.length * size * 0.62 + 10;
  svgEl('rect', { x: x - w / 2, y: y - size + 1, width: w, height: size + 6, rx: (size + 6) / 2, fill }, g);
  label(c, x, y + 2, s, g, { anchor: 'middle', size, weight: 700, fill: ink });
  return g;
}

/** Stars, `value` out of 5, filled in part. */
export function stars(
  parent: Element,
  x: number,
  y: number,
  size: number,
  value: number,
  on: string,
  off: string,
): void {
  const r = size / 2;
  const path = (cx: number) =>
    `M${Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const k = i % 2 ? r * 0.45 : r;
      return `${(cx + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`;
    }).join('L')}Z`;
  for (let i = 0; i < 5; i++) {
    const cx = x + r + i * size * 1.1;
    svgEl('path', { d: path(cx), fill: off, 'pointer-events': 'none' }, parent);
    const f = clamp(value - i, 0, 1);
    if (f <= 0) continue;
    const id = nextId();
    const clip = svgEl('clipPath', { id }, parent);
    svgEl('rect', { x: cx - r, y: y - r, width: size * f, height: size }, clip);
    svgEl('path', { d: path(cx), fill: on, 'clip-path': `url(#${id})`, 'pointer-events': 'none' }, parent);
  }
}
