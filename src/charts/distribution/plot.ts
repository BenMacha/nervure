import { hover, legend, SIZE, text, type Ctx, type Row } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { ticksFor } from '../../core/frame.ts';
import { labelStride, linear, niceDomain, type Domain } from '../../core/scale.ts';
import { ticksAcross } from '../shared.ts';

export interface Plot {
  L: number;
  R: number;
  T: number;
  B: number;
  x: (v: number) => number;
  y: (v: number) => number;
  /** Value under a pixel of the horizontal axis. */
  at: (px: number) => number;
}
interface PlotOptions {
  xLabel?: string;
  yLabel?: string;
  /** Room kept under the drawing (a legend). */
  bottom?: number;
  right?: number;
  /** Pixels kept free inside the frame, so that points are not cut. */
  inset?: number;
  xText?: (v: number) => string;
  yText?: (v: number) => string;
}
export const xDomain = (c: Ctx, v: number[]): Domain => niceDomain(v, { count: ticksAcross(c) });
export const yDomain = (c: Ctx, v: number[], zero = false): Domain => niceDomain(v, { count: ticksFor(c), zero });
/** Figures with two significant digits: densities are small numbers. */
export const short = (c: Ctx) => (v: number) =>
  new Intl.NumberFormat(c.locale, { maximumSignificantDigits: 2 }).format(v);

/** Two value axes: a grid with its figures on the left, figures under the drawing, and the titles of the axes. */
export function plot(c: Ctx, X: Domain, Y: Domain, o: PlotOptions = {}): Plot {
  const F = c.theme.font;
  const xt = o.xText ?? ((v: number) => c.fmt(v));
  const yt = o.yText ?? ((v: number) => c.fmt(v));
  const L = 14 + Math.max(0, ...Y.ticks.map((t) => textWidth(yt(t), SIZE, F))) + (o.yLabel ? 16 : 0);
  const R = Math.max(L + 1, c.w - (o.right ?? 14));
  const T = 12;
  const bottom = o.bottom ?? 0;
  const B = Math.max(T + 1, c.h - bottom - (o.xLabel ? 42 : 26));
  const p = o.inset ?? 0;
  const x = linear(X, L + p, R - p);
  const y = linear(Y, B - p, T + p);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  Y.ticks.forEach((t) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    text(c, L - 8, y(t) + 4, yt(t), back, { anchor: 'end' });
  });
  const every = labelStride(X.ticks.length, R - L, 14 + Math.max(0, ...X.ticks.map((t) => textWidth(xt(t), SIZE, F))));
  X.ticks.forEach((t, i) => {
    if (i % every === 0) text(c, x(t), B + 18, xt(t), back, { anchor: 'middle' });
  });
  if (o.xLabel)
    text(c, (L + R) / 2, c.h - bottom - 6, o.xLabel, back, { anchor: 'middle', size: 11, fill: c.theme.muted });
  if (o.yLabel)
    text(c, 0, 0, o.yLabel, back, { anchor: 'middle', size: 11, fill: c.theme.muted }).setAttribute(
      'transform',
      `translate(12 ${(T + B) / 2}) rotate(-90)`,
    );
  const at = (px: number) => X.min + ((px - L - p) / (R - L - 2 * p || 1)) * (X.max - X.min);
  return { L, R, T, B, x, y, at };
}

/** Legend that switches groups off, when there is more than one. */
export const groupLegend = (c: Ctx, groups: { name: string; color: string }[], shown = true): number =>
  shown && groups.length > 1 ? legend(c, groups, true) : 0;

/** A vertical guide that follows the pointer, and the tooltip of what lies under it. */
export function guide(
  c: Ctx,
  p: Plot,
  read: (value: number) => { x: number; title: string; rows: Row[] } | null,
): void {
  // Left out of the exports.
  const g = svgEl('g', { 'data-part': 'guide' }, c.svg);
  const zone = svgEl('rect', { x: p.L, y: p.T, width: p.R - p.L, height: p.B - p.T, fill: 'transparent' }, g);
  const line = svgEl(
    'line',
    {
      y1: p.T,
      y2: p.B,
      stroke: c.theme.muted,
      'stroke-dasharray': '3 3',
      visibility: 'hidden',
      'pointer-events': 'none',
    },
    g,
  );
  hover(
    c,
    zone,
    (px, py) => {
      const found = Number.isFinite(px) ? read(p.at(px)) : null;
      if (!found) return;
      line.setAttribute('x1', String(found.x));
      line.setAttribute('x2', String(found.x));
      line.removeAttribute('visibility');
      c.tip(px, py, found.title, found.rows);
    },
    () => line.setAttribute('visibility', 'hidden'),
  );
}
