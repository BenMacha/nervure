import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';

/** Colours of the usual states of a place. */
export const STATES: Record<string, string> = {
  free: '#3aa76d',
  available: '#3aa76d',
  open: '#3aa76d',
  taken: '#9aa5ad',
  sold: '#c8384f',
  busy: '#c8384f',
  occupied: '#c8384f',
  reserved: '#e9b44c',
  booked: '#e9b44c',
  option: '#e9b44c',
  closed: '#9aa5ad',
  visitor: '#4f9dde',
};
export const GREEN = '#3aa76d';
export const AMBER = '#e9b44c';
export const ORANGE = '#ee8a35';
export const RED = '#d1495b';
export const BLUE = '#4f9dde';

/** Colour of a state: the user's, the usual one, else the palette. */
export const stateColor = (c: Ctx, colors: Record<string, string> | undefined, states: string[], state: string) =>
  c.color(state, colors?.[state] ?? STATES[state], Math.max(0, states.indexOf(state)));

/** Green, amber, orange or red for a share that fills up: a car, a section, a bin. */
export const fillColor = (share: number): string =>
  share >= 1 ? RED : share >= 0.8 ? ORANGE : share >= 0.5 ? AMBER : GREEN;
export const FILL_NAMES = ['Under 50 %', '50 to 80 %', '80 to 99 %', 'Full'];
export const FILL_COLORS = [GREEN, AMBER, ORANGE, RED];

export const num = (v: number | null | undefined, fallback = 0): number => (isNum(v) ? v : fallback);
export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
export const share = (v: number, all: number): number => (all > 0 ? clamp(v / all, 0, 1) : 0);
export const pct = (v: number): string => `${Math.round(v * 100)} %`;

/** Hours from '08:30', '8h30' or a number of hours; null when unreadable. */
export function hours(v: string | number | null | undefined): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const m = /^(\d{1,2})[:h.](\d{2})?/.exec((v ?? '').trim());
  return m ? Number(m[1]) + Number(m[2] ?? 0) / 60 : null;
}
/** '08:30' from hours. */
export const clock = (h: number): string => {
  const m = Math.round(h * 60);
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** A white or dark outline under a text, so that it reads on any ground. */
export function halo(c: Ctx, t: SVGTextElement): SVGTextElement {
  t.setAttribute('paint-order', 'stroke');
  t.setAttribute('stroke', c.theme.surface);
  t.setAttribute('stroke-width', '3');
  t.setAttribute('stroke-linejoin', 'round');
  t.setAttribute('pointer-events', 'none');
  return t;
}
/** Text that the pointer goes through. */
export const label = (...args: Parameters<typeof text>): SVGTextElement => {
  const t = text(...args);
  t.setAttribute('pointer-events', 'none');
  return t;
};

/** Small person: a head and shoulders, `h` pixels high, standing on `y`. */
export function person(parent: Element, x: number, y: number, h: number, fill: string): SVGPathElement {
  const r = h * 0.2;
  const w = h * 0.34;
  return svgEl(
    'path',
    {
      d: `M${x} ${y - h}a${r} ${r} 0 1 0 0.01 0ZM${x - w} ${y}v${-h * 0.32}a${w} ${h * 0.24} 0 0 1 ${w * 2} 0v${h * 0.32}Z`,
      fill,
    },
    parent,
  );
}

// Icons drawn in a box of 24 around their centre, with round strokes; a few are filled.
const ICONS: Record<string, string> = {
  school: 'M-9 9V-1L0-7L9-1V9ZM-3 9V3H3V9M0-7V-11H4',
  transport: 'M-7-9H7Q9-9 9-7V5H-9V-7Q-9-9-7-9ZM-9-1H9M-6 5V8M6 5V8M-5 2H-4M4 2H5',
  shop: 'M-8-3H8L6 9H-6ZM-4-3V-5A4 4 0 0 1 4-5V-3',
  health: 'M-3-9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z',
  park: 'M0 10V2M0-9A6 6 0 0 1 6-3A5 5 0 0 1 0 3A5 5 0 0 1-6-3A6 6 0 0 1 0-9Z',
  food: 'M-6-9V-3Q-6 0-3.5 0Q-1 0-1-3V-9M-3.5 0V9M5 9V-9Q1-6 1 0H5',
  sport: 'M0-9A9 9 0 1 1 0 9A9 9 0 1 1 0-9ZM-9 0H9M0-9Q5 0 0 9M0-9Q-5 0 0 9',
  culture: 'M-9-4L0-9L9-4ZM-7-2V7M-2.5-2V7M2.5-2V7M7-2V7M-9 9H9',
  walk: 'M1-9.5A1.6 1.6 0 1 0 1.01-9.5ZM-1-5L3-4L4 0M-1-5L-2 2L-5 9M-2 2L2 5L3 9M-1-5L-4-1',
  bike: 'M-5 4m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5 4m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M-5 4L-1-4H4L5 4M-1-4L-2-7H-4M4-4L3-7H6',
  car: 'M-9 4V-1L-6-6H6L9-1V4ZM-6 4V7M6 4V7M-9-1H9M-6 1.5H-5M5 1.5H6',
  bolt: 'M2-10L-6 2H0L-2 10L6-2H0Z',
  accessible: 'M-1-10A1.6 1.6 0 1 0-0.99-10ZM-1-5V2H5L7 7M-1-1.5H4M-4-2A6.5 6.5 0 1 0 4 6',
  quiet: 'M-8-3H-4L1-8V8L-4 3H-8ZM4-3L8 3M8-3L4 3',
  first: 'M-2-5L1-8V8M-2 8H4',
  lift: 'M-7-10H7V10H-7ZM0-10V10M-4-3L-2.5-6L-1-3M1 3L2.5 6L4 3',
  stairs: 'M-9 9H-4V4H1V-1H6V-6H10',
};
const FILLED = new Set(['health', 'bolt']);
export type IconName = keyof typeof ICONS;
/** An icon of `size` pixels centred on x, y. */
export function icon(parent: Element, name: string, x: number, y: number, size: number, color: string): SVGPathElement {
  const k = size / 24;
  const filled = FILLED.has(name);
  return svgEl(
    'path',
    {
      d: ICONS[name] ?? ICONS.school,
      transform: `translate(${x} ${y}) scale(${k})`,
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
