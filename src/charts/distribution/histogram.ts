import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { barPath, curvePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { labelStride, linear, niceDomain, niceStep } from '../../core/scale.ts';
import { density, range } from '../../core/stats.ts';
import type { HistogramSpec } from '../../specs/distribution.ts';
import { grow, row, series, ticksAcross, tips, trace } from '../shared.ts';

interface Bin {
  from: number;
  to: number;
  count: number;
}
/** Bins of a round width. */
export function binsOf(values: number[], wanted?: number): Bin[] {
  const v = values.filter(Number.isFinite);
  if (!v.length) return [];
  const lo = Math.min(...v);
  const hi = Math.max(...v);
  const step = niceStep(hi - lo || 1, wanted ?? Math.ceil(Math.log2(v.length) + 1));
  const start = Math.floor(lo / step) * step;
  const bins = Array.from({ length: Math.max(1, Math.floor((hi - start) / step + 1e-9) + 1) }, (_, i): Bin => ({
    from: start + i * step,
    to: start + (i + 1) * step,
    count: 0,
  }));
  v.forEach((x) => {
    const b = bins[Math.min(bins.length - 1, Math.floor((x - start) / step + 1e-9))];
    b.count++;
  });
  return bins;
}

function draw(c: Ctx, s: HistogramSpec): void {
  const bins = binsOf(s.values, s.bins);
  if (!bins.length) return;
  const color = c.color('histogram', s.color, 0);
  const Y = niceDomain(
    bins.map((b) => b.count),
    { zero: true, count: Math.max(2, Math.floor(c.h / 60)) },
  );
  const L = 44;
  const R = c.w - 10;
  const T = 12;
  const B = c.h - 26;
  const y = linear(Y, B, T);
  const domain = { min: bins[0].from, max: bins[bins.length - 1].to, ticks: [] };
  const x = linear(domain, L, R);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  Y.ticks.forEach((t) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    text(c, L - 8, y(t) + 4, c.fmt(t), back, { anchor: 'end' });
  });
  const edges = [...bins.map((b) => b.from), domain.max];
  const every = labelStride(edges.length, R - L, (R - L) / Math.max(1, ticksAcross(c)) / 1.4);
  edges.forEach((v, i) => {
    if (i % every === 0) text(c, x(v), B + 18, c.fmt(v), back, { anchor: 'middle' });
  });
  bins.forEach((b, i) => {
    const e = svgEl(
      'path',
      {
        d: barPath(x(b.from) + 0.5, y(b.count), Math.max(1, x(b.to) - x(b.from) - 1), B - y(b.count), 3, 'top'),
        fill: color,
        'data-series': c.fmt(b.from),
      },
      g,
    );
    grow(c, e, 0, B, 'Y', i * 30);
    tips(c, e, `${c.fmt(b.from)} – ${c.fmt(b.to)}`, [row(c, color, '', b.count)]);
  });
  if (!s.curve) return;
  const at = range(domain.min, domain.max, 90);
  const scale = s.values.length * (bins[0].to - bins[0].from);
  trace(
    c,
    svgEl(
      'path',
      {
        d: curvePath(density(s.values, at).map((k, i): [number, number] => [x(at[i]), y(Math.min(Y.max, k * scale))])),
        fill: 'none',
        stroke: c.theme.strong,
        'stroke-width': 1.8,
      },
      g,
    ),
    400,
  );
}

export const histogram: ChartDefinition<HistogramSpec> = {
  draw,
  describe: (s) => `${s.values.length} values`,
  table: (s) => [['From', 'To', 'Count'], ...binsOf(s.values, s.bins).map((b) => [b.from, b.to, b.count])],
};
