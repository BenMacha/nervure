import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { WilkinsonSpec } from '../../specs/distribution.ts';
import { grow, row, series, tips } from '../shared.ts';
import { plot, xDomain } from './plot.ts';

/** Stacks of a sample: each one takes the values less than `width` past its first, and stands in the middle of that interval. */
export function stacks(values: number[], width: number): { at: number; values: number[] }[] {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b);
  const out: { at: number; values: number[] }[] = [];
  for (let i = 0; i < v.length;) {
    let j = i;
    while (j < v.length && v[j] - v[i] < width) j++;
    j = Math.max(j, i + 1);
    out.push({ at: v[i] + width / 2, values: v.slice(i, j) });
    i = j;
  }
  return out;
}

function draw(c: Ctx, s: WilkinsonSpec): void {
  const values = s.values.filter(Number.isFinite);
  if (!values.length) return;
  const color = c.color('wilkinson', s.color, 0);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const across = Math.max(20, c.w - 60);
  const room = Math.max(10, c.h - (s.xLabel ? 58 : 42));
  // The width of a stack that gives the largest dots still fitting in the height.
  const tallestOf = (w: number) => Math.max(...stacks(values, w).map((k) => k.values.length));
  const sizeOf = (w: number) => Math.min((across * w) / (span + w), room / tallestOf(w));
  const width = s.bins
    ? span / Math.max(1, s.bins)
    : Array.from({ length: 53 }, (_, i) => span / (60 - i)).reduce((a, b) => (sizeOf(b) > sizeOf(a) ? b : a));
  const X = xDomain(c, [lo, hi + width]);
  const p = plot(c, X, { ...niceDomain([]), ticks: [] }, { xLabel: s.xLabel, inset: 4 });
  const piles = stacks(values, width);
  const tallest = Math.max(...piles.map((k) => k.values.length));
  const size = Math.max(1, Math.min(24, p.x(X.min + width) - p.x(X.min), (p.B - p.T) / tallest));
  const r = Math.max(0.5, size / 2 - 0.6);
  const g = series(c);
  svgEl('line', { x1: p.L, x2: p.R, y1: p.B, y2: p.B, stroke: c.theme.muted }, g);
  piles.forEach((k, i) => {
    const e = svgEl('g', { 'data-series': c.fmt(k.at) }, g);
    const x = p.x(k.at);
    k.values.forEach((_, j) => {
      const dot = svgEl('circle', { cx: x, cy: p.B - size * (j + 0.5), r, fill: color }, e);
      grow(c, dot, x, p.B - size * (j + 0.5), '', Math.min(900, j * 45 + i * 10), 300);
    });
    tips(c, e, k.values.length > 1 ? `${c.fmt(k.values[0])} – ${c.fmt(k.values.at(-1)!)}` : c.fmt(k.values[0]), [
      row(c, color, 'values', k.values.length),
    ]);
  });
}

export const wilkinson: ChartDefinition<WilkinsonSpec> = {
  draw,
  describe: (s) => `${s.values.filter(Number.isFinite).length} values`,
  table: (s) => [['Value'], ...s.values.filter(Number.isFinite).map((v) => [v])],
};
