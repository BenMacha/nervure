import { addMark, hover, SIZE, text, type Ctx, type Row } from '../../core/context.ts';
import { nextId, svgEl, textWidth } from '../../core/dom.ts';
import { labelStride, linear, type Domain } from '../../core/scale.ts';

/** Colours of the states, the same in every health chart; they read on a light and a dark ground. */
export const OK = '#2a9d8f';
export const FAIR = '#8cc152';
export const WATCH = '#e9b44c';
export const HIGH = '#f08c3c';
export const ALERT = '#d1495b';
export const DEEP = '#9c2f4f';
export const LOW = '#4f9dde';
export const SCALE = [OK, FAIR, WATCH, HIGH, ALERT, DEEP];

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const one = (v: number): number => Math.round(v * 10) / 10;

/** "07:30" → 450 minutes; a number stays as it is. */
export function minutes(v: string | number | undefined): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(v ?? '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}
export const hhmm = (m: number): string => {
  const r = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}`;
};
/** Ticks every round number of minutes, as many as fit in `width` pixels. */
export function clockTicks(t0: number, t1: number, width: number): number[] {
  const step = [15, 30, 60, 120, 180, 240, 360].find((s) => width / ((t1 - t0) / s) > 48) ?? 720;
  const out: number[] = [];
  for (let t = Math.ceil(t0 / step) * step; t <= t1 + 1e-9; t += step) out.push(t);
  return out;
}

export interface Plot {
  L: number;
  R: number;
  T: number;
  B: number;
  x: (v: number) => number;
  y: (v: number) => number;
  yd: Domain;
  back: SVGGElement;
}
/** Values on the left, values or names under the drawing, the titles of both axes. */
export function plot(
  c: Ctx,
  xd: Domain,
  yd: Domain,
  o: {
    x?: (v: number) => string;
    y?: (v: number) => string;
    xTitle?: string;
    yTitle?: string;
    top?: number;
    right?: number;
    bottom?: number;
    xGrid?: boolean;
    flip?: boolean;
    left?: number;
  } = {},
): Plot {
  const F = c.theme.font;
  const fy = o.y ?? ((v: number) => c.fmt(v));
  const fx = o.x ?? ((v: number) => c.fmt(v));
  const L = o.left ?? 10 + Math.max(0, ...yd.ticks.map((t) => textWidth(fy(t), SIZE, F)));
  const R = Math.max(L + 10, c.w - (o.right ?? 12));
  const T = (o.top ?? 8) + (o.yTitle ? 18 : 0);
  const B = Math.max(T + 10, c.h - (o.bottom ?? 0) - 24 - (o.xTitle ? 14 : 0));
  const x = linear(xd, L, R);
  const y = o.flip ? linear(yd, T, B) : linear(yd, B, T);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const skipY = labelStride(yd.ticks.length, B - T, 16);
  yd.ticks.forEach((t, i) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    if (i % skipY === 0 && fy(t)) text(c, L - 7, y(t) + 4, fy(t), back, { anchor: 'end' });
  });
  const every = labelStride(
    xd.ticks.length,
    R - L,
    14 + Math.max(0, ...xd.ticks.map((t) => textWidth(fx(t), SIZE, F))),
  );
  xd.ticks.forEach((t, i) => {
    if (o.xGrid !== false) svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back);
    if (i % every === 0) text(c, x(t), B + 17, fx(t), back, { anchor: 'middle' });
  });
  if (o.yTitle) text(c, 4, T - 11, o.yTitle, back, { size: 11, fill: c.theme.muted });
  if (o.xTitle) text(c, (L + R) / 2, B + 33, o.xTitle, back, { anchor: 'middle', size: 11, fill: c.theme.muted });
  return { L, R, T, B, x, y, yd, back };
}
/** Domain of names: one tick at each index, from -0.5 to n - 0.5. */
export const names = (n: number): Domain => ({
  min: -0.5,
  max: Math.max(0.5, n - 0.5),
  ticks: Array.from({ length: n }, (_, i) => i),
});

/** A band of values across the plot, with its name at the right when it fits. */
export function band(
  c: Ctx,
  p: Plot,
  from: number,
  to: number,
  color: string,
  label = '',
  opacity = 0.12,
): SVGRectElement {
  const a = p.y(clamp(from, p.yd.min, p.yd.max));
  const b = p.y(clamp(to, p.yd.min, p.yd.max));
  const r = svgEl(
    'rect',
    { x: p.L, y: Math.min(a, b), width: p.R - p.L, height: Math.abs(a - b), fill: color, 'fill-opacity': opacity },
    p.back,
  );
  if (label && Math.abs(a - b) >= 13) {
    const t = text(c, p.R - 4, Math.min(a, b) + 11, label, p.back, {
      anchor: 'end',
      size: 10,
      weight: 600,
      fill: c.theme.muted,
    });
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('stroke', c.theme.surface);
    t.setAttribute('stroke-width', '3');
  }
  return r;
}

/** One line of dashes across the plot with a label at its right end. */
export function rule(c: Ctx, p: Plot, v: number, color: string, label = ''): void {
  if (v < p.yd.min || v > p.yd.max) return;
  const y = p.y(v);
  svgEl(
    'line',
    { x1: p.L, x2: p.R, y1: y, y2: y, stroke: color, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' },
    p.back,
  );
  if (!label) return;
  const t = text(c, p.R - 3, y - 4, label, p.back, { anchor: 'end', size: 11, weight: 600, fill: color });
  t.setAttribute('paint-order', 'stroke');
  t.setAttribute('stroke', c.theme.surface);
  t.setAttribute('stroke-width', '3');
}

/**
 * Tooltip of the nearest point when the pointer moves over the plot, a dot on it, and the points read
 * with the keyboard (at most about 60).
 */
export function scrub(
  c: Ctx,
  p: Plot,
  xs: number[],
  ys: number[],
  read: (i: number) => { title: string; rows: Row[]; color?: string },
): void {
  if (!xs.length) return;
  const zone = svgEl(
    'rect',
    { x: p.L, y: p.T, width: p.R - p.L, height: p.B - p.T, fill: 'transparent', 'data-part': 'scrub' },
    c.svg,
  );
  const dot = svgEl('circle', { r: 4.5, fill: 'none', stroke: c.theme.strong, 'stroke-width': 2, opacity: 0 }, c.svg);
  dot.setAttribute('pointer-events', 'none');
  const near = (x: number) => xs.reduce((b, v, i) => (Math.abs(v - x) < Math.abs(xs[b] - x) ? i : b), 0);
  hover(
    c,
    zone,
    (x) => {
      const i = near(x);
      const r = read(i);
      dot.setAttribute('cx', String(xs[i]));
      dot.setAttribute('cy', String(ys[i]));
      dot.setAttribute('opacity', '1');
      c.tip(xs[i], ys[i], r.title, r.rows);
    },
    () => dot.setAttribute('opacity', '0'),
  );
  const step = Math.max(1, Math.ceil(xs.length / 60));
  xs.forEach((x, i) => {
    if (i % step) return;
    const r = read(i);
    addMark(c, {
      x,
      y: ys[i],
      title: r.title,
      rows: r.rows,
      label: [r.title, ...r.rows.map((w) => (w.name ? `${w.name}: ${w.value ?? ''}` : (w.value ?? '')))].join(', '),
    });
  });
}

/** A round face: smiles at 0, frowns at 1. */
export function face(parent: Element, cx: number, cy: number, r: number, pain: number, color: string): SVGGElement {
  const g = svgEl('g', {}, parent);
  const ink = '#1f2937';
  const w = Math.max(1, r * 0.1);
  svgEl('circle', { cx, cy, r, fill: color }, g);
  for (const k of [-1, 1]) {
    svgEl('circle', { cx: cx + k * r * 0.34, cy: cy - r * 0.2, r: Math.max(0.8, r * 0.1), fill: ink }, g);
    if (pain > 0.6) {
      const lift = r * 0.16 * (pain - 0.5);
      svgEl(
        'path',
        {
          d: `M${cx + k * r * 0.52} ${cy - r * 0.4 - lift}L${cx + k * r * 0.18} ${cy - r * 0.42 + lift}`,
          stroke: ink,
          'stroke-width': w,
          'stroke-linecap': 'round',
        },
        g,
      );
    }
  }
  const m = 1 - pain * 2;
  const y = cy + r * 0.38 - m * r * 0.08;
  svgEl(
    'path',
    {
      d: `M${cx - r * 0.4} ${y - m * r * 0.08}Q${cx} ${y + m * r * 0.34} ${cx + r * 0.4} ${y - m * r * 0.08}`,
      fill: 'none',
      stroke: ink,
      'stroke-width': w * 1.2,
      'stroke-linecap': 'round',
    },
    g,
  );
  return g;
}

/** A capsule lying down, its right half lighter. */
export function capsule(
  parent: Element,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  filled: boolean,
  dashed = false,
): SVGGElement {
  const g = svgEl('g', {}, parent);
  const base = { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2 };
  if (filled) {
    svgEl('rect', { ...base, fill: color }, g);
    svgEl(
      'path',
      {
        d: `M${x} ${y - h / 2}H${x + w / 2 - h / 2}A${h / 2} ${h / 2} 0 0 1 ${x + w / 2 - h / 2} ${y + h / 2}H${x}Z`,
        fill: '#ffffff',
        'fill-opacity': 0.4,
      },
      g,
    );
  } else
    svgEl(
      'rect',
      { ...base, fill: 'none', stroke: color, 'stroke-width': 1.5, 'stroke-dasharray': dashed ? '3 2' : undefined },
      g,
    );
  return g;
}

/** A standing person, `s` pixels high, its feet at `y`. */
export function person(parent: Element, x: number, y: number, s: number, fill: string): void {
  svgEl('circle', { cx: x, cy: y - s * 0.8, r: s * 0.2, fill }, parent);
  svgEl(
    'path',
    {
      d: `M${x - s * 0.3} ${y}V${y - s * 0.32}Q${x - s * 0.3} ${y - s * 0.56} ${x} ${y - s * 0.56}Q${x + s * 0.3} ${y - s * 0.56} ${x + s * 0.3} ${y - s * 0.32}V${y}Z`,
      fill,
    },
    parent,
  );
}

/** A tick in a circle: done. */
export function check(parent: Element, x: number, y: number, r: number, color: string): void {
  svgEl('circle', { cx: x, cy: y, r, fill: color }, parent);
  svgEl(
    'path',
    {
      d: `M${x - r * 0.45} ${y}L${x - r * 0.1} ${y + r * 0.38}L${x + r * 0.5} ${y - r * 0.38}`,
      fill: 'none',
      stroke: '#ffffff',
      'stroke-width': Math.max(1.2, r * 0.28),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    parent,
  );
}

/** A small figure, its name above it. */
export function stat(
  c: Ctx,
  parent: Element,
  x: number,
  y: number,
  label: string,
  value: string,
  color?: string,
  anchor: 'start' | 'middle' | 'end' = 'start',
): void {
  text(c, x, y, label, parent, { anchor, size: 10, fill: c.theme.muted });
  text(c, x, y + 17, value, parent, { anchor, size: 15, weight: 700, fill: color ?? c.theme.strong });
}

/** Gradient across, from the first colour to the last. */
export function across(c: Ctx, colors: string[]): string {
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const g = svgEl('linearGradient', { id, x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  colors.forEach((k, i) => svgEl('stop', { offset: i / Math.max(1, colors.length - 1), 'stop-color': k }, g));
  return `url(#${id})`;
}

/** Linear value of a curve at `a`, between the ages around it. */
export function at(xs: number[], ys: number[], a: number): number | null {
  for (let i = 1; i < xs.length; i++)
    if (a <= xs[i] && a >= xs[i - 1]) {
      const t = (a - xs[i - 1]) / (xs[i] - xs[i - 1] || 1);
      return ys[i - 1] + (ys[i] - ys[i - 1]) * t;
    }
  return null;
}
