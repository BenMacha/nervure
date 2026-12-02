import { SIZE, text, type Ctx } from './context.ts';
import { fit, svgEl, textWidth } from './dom.ts';
import { labelStride, linear, type Domain } from './scale.ts';

export interface Frame {
  L: number;
  R: number;
  T: number;
  B: number;
  band: number;
  y: (v: number) => number;
  centre: (i: number) => number;
  back: SVGGElement;
}

/** Values on the left, categories under the drawing. */
export function categoryFrame(c: Ctx, names: string[], domain: Domain, T = 14): Frame {
  const F = c.theme.font;
  const n = Math.max(1, names.length);
  const L = 12 + Math.max(0, ...domain.ticks.map((t) => textWidth(c.fmt(t), SIZE, F)));
  const R = c.w - 10;
  const B = c.h - 26;
  const band = (R - L) / n;
  const y = linear(domain, B, T);
  c.area = { x: L, y: T, width: R - L, height: B - T };
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  domain.ticks.forEach((t) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    text(c, L - 8, y(t) + 4, c.fmt(t), back, { anchor: 'end' });
  });
  const every = labelStride(n, R - L, Math.min(90, 10 + Math.max(0, ...names.map((x) => textWidth(x, SIZE, F)))));
  const centre = (i: number) => L + (i + 0.5) * band;
  names.forEach((x, i) => {
    if (i % every === 0) text(c, centre(i), B + 18, fit(x, band * every - 4, SIZE, F), back, { anchor: 'middle' });
  });
  return { L, R, T, B, band, y, centre, back };
}
export const ticksFor = (c: Ctx): number => Math.max(2, Math.floor(c.h / 60));
