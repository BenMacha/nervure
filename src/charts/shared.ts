import { addMark, clickable, hover, inkOn, said, SIZE, text, type Ctx, type Row } from '../core/context.ts';
import { fit, nextId, svgEl, textWidth, wrap } from '../core/dom.ts';
import { labelStride, linear, type Domain } from '../core/scale.ts';
import type { Item } from '../types.ts';

export const series = (c: Ctx) => svgEl('g', { 'data-part': 'series' }, c.svg);
export const shown = (c: Ctx, d: Item) => d.label ?? c.fmt(d.value);
export const positive = (c: Ctx, data: Item[]) =>
  data
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)
    .map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
export function item(c: Ctx, e: SVGElement, d: Item & { color: string }, onItemClick?: (id: string) => void): void {
  const rows = [{ color: d.color, name: '', value: shown(c, d) }];
  const point = { label: d.name, value: d.value, index: c.marks[0]?.length ?? 0, item: d, color: d.color };
  addMark(c, { el: e, title: d.name, rows, label: said(d.name, rows), point });
  hover(
    c,
    e,
    (x, y) => {
      e.setAttribute('opacity', '0.85');
      c.tip(x, y, d.name, rows, point);
    },
    () => e.removeAttribute('opacity'),
  );
  if (onItemClick && d.id !== undefined) clickable(e, d.name, () => onItemClick(d.id!));
}
/** Name and value in the middle of a shape, only if they fit. */
export function caption(
  c: Ctx,
  parent: Element,
  d: Item & { color: string },
  cx: number,
  cy: number,
  w: number,
  h: number,
): void {
  const fill = inkOn(d.color);
  const F = c.theme.font;
  const value = shown(c, d);
  if (w < 34 || h < 16) return;
  const two = h >= 34 && textWidth(value, 11, F) <= w;
  const name = fit(d.name, w, 11, F);
  if (name.length < 3 && name !== d.name) return;
  text(c, cx, cy + (two ? -2 : 4), name, parent, { anchor: 'middle', size: 11, fill });
  if (two) text(c, cx, cy + 13, value, parent, { anchor: 'middle', size: 11, weight: 700, fill });
}

/** Entrances shared by the charts. */
export function grow(
  c: Ctx,
  e: SVGElement,
  x: number,
  y: number,
  axis: 'X' | 'Y' | '' = '',
  delay = 0,
  duration = 500,
): void {
  if (!c.anim) return;
  e.style.transformOrigin = `${x}px ${y}px`;
  c.animate(e, [{ transform: `scale${axis}(0)` }, { transform: 'none' }], duration, delay);
}
export function trace(c: Ctx, e: SVGElement, delay = 0, duration = 900): void {
  if (!c.anim) return;
  e.setAttribute('pathLength', '1');
  c.animate(
    e,
    [
      { strokeDasharray: '1', strokeDashoffset: '1' },
      { strokeDasharray: '1', strokeDashoffset: '0' },
    ],
    duration,
    delay,
    'cubic-bezier(.65,0,.35,1)',
  );
}
export function appear(c: Ctx, e: SVGElement, delay = 0, duration = 400): void {
  if (c.anim) c.animate(e, [{ opacity: 0 }, { opacity: 1 }], duration, delay);
}

/** Tooltip of one mark, which fades a little while it is read. */
export function tips(c: Ctx, e: SVGElement, title: string, rows: Row[] = []): void {
  const point = { label: title, index: c.marks[0]?.length ?? 0 };
  addMark(c, { el: e, title, rows, label: said(title, rows), point });
  hover(
    c,
    e,
    (x, y) => {
      e.setAttribute('opacity', '0.82');
      c.tip(x, y, title, rows, point);
    },
    () => {
      e.removeAttribute('opacity');
    },
  );
}
export const row = (c: Ctx, color: string | undefined, name: string, v: number): Row => ({
  color,
  name,
  value: c.fmt(v),
});
/** A share, written with the locale only: the format of the values (a currency, a unit) does not apply to it. */
export const percent = (c: Ctx, v: number, all: number): string =>
  `${new Intl.NumberFormat(c.locale, { maximumFractionDigits: 1 }).format(Math.round((v / (all || 1)) * 1000) / 10)} %`;

/** Text in the middle of a shape, on several lines if needed. */
export function centred(
  c: Ctx,
  parent: Element,
  value: string,
  x: number,
  y: number,
  max: number,
  o: { size?: number; fill?: string; weight?: number; lines?: number } = {},
): void {
  const size = o.size ?? SIZE;
  const lines = wrap(value, max, size, c.theme.font, o.lines ?? 3);
  lines.forEach((l, i) => {
    text(c, x, y + size * 0.35 + (i - (lines.length - 1) / 2) * size * 1.2, l, parent, {
      anchor: 'middle',
      size,
      fill: o.fill,
      weight: o.weight,
    }).setAttribute('pointer-events', 'none');
  });
}

export interface RowFrame {
  L: number;
  R: number;
  T: number;
  B: number;
  step: number;
  x: (v: number) => number;
  middle: (i: number) => number;
  back: SVGGElement;
}
/** Names on the left, one row each, and values along the bottom. */
export function rowFrame(
  c: Ctx,
  names: string[],
  domain: Domain,
  o: { right?: number; axis?: boolean; top?: number } = {},
): RowFrame {
  const F = c.theme.font;
  const n = Math.max(1, names.length);
  const L = 12 + Math.min(c.w * 0.35, 150, Math.max(0, ...names.map((x) => textWidth(x, SIZE, F))));
  const R = c.w - (o.right ?? 16);
  const T = o.top ?? 6;
  const B = c.h - (o.axis === false ? 6 : 26);
  const step = (B - T) / n;
  const x = linear(domain, L, R);
  const middle = (i: number) => T + (i + 0.5) * step;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  if (o.axis !== false) {
    const every = labelStride(
      domain.ticks.length,
      R - L,
      14 + Math.max(0, ...domain.ticks.map((t) => textWidth(c.fmt(t), SIZE, F))),
    );
    domain.ticks.forEach((t, i) => {
      svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back);
      if (i % every === 0) text(c, x(t), B + 18, c.fmt(t), back, { anchor: 'middle' });
    });
  }
  const skip = labelStride(n, B - T, 14);
  names.forEach((name, i) => {
    if (i % skip) return;
    const t = text(c, L - 8, middle(i) + 4, fit(name, L - 10, SIZE, F), back, { anchor: 'end' });
    if (t.textContent !== name) svgEl('title', {}, t, name);
  });
  return { L, R, T, B, step, x, middle, back };
}
export const ticksAcross = (c: Ctx): number => Math.max(2, Math.floor(c.w / 110));

/** Arrow head shared by the arrows of a drawing. */
export function arrow(c: Ctx, color: string): string {
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  svgEl(
    'path',
    { d: 'M0 0L8 4L0 8Z', fill: color },
    svgEl(
      'marker',
      { id, viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
      defs,
    ),
  );
  return `url(#${id})`;
}

/** The main figure of a chart: it counts from `from` while the chart moves. */
export function counted(c: Ctx, e: SVGTextElement, value: number, unit = '', from = 0): void {
  c.count(from, value, (v) => {
    e.textContent = `${c.fmt(v)}${unit}`;
  });
}
