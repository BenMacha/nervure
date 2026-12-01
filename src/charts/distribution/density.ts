import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { areaPath, curvePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { range } from '../../core/stats.ts';
import type { DensitySpec } from '../../specs/distribution.ts';
import { appear, grow, series, trace } from '../shared.ts';
import { bandwidth, kde, mean, quantile } from './math.ts';
import { groupLegend, guide, plot, short, xDomain, yDomain } from './plot.ts';
import { clean, sampleTable } from './samples.ts';

function draw(c: Ctx, s: DensitySpec): void {
  const all = clean(c, s.data);
  const bottom = groupLegend(c, all, s.legend !== false);
  const data = all.filter((d) => d.values.length && !c.hidden.has(d.name));
  const values = data.flatMap((d) => d.values);
  if (!values.length) return;
  const h = data.map((d) => (s.bandwidth && s.bandwidth > 0 ? s.bandwidth : bandwidth(d.values)));
  const X = xDomain(c, [Math.min(...values) - 2 * Math.min(...h), Math.max(...values) + 2 * Math.min(...h)]);
  const at = range(X.min, X.max, 120);
  const curves = data.map((d, i) => kde(d.values, at, h[i]));
  const Y = yDomain(c, curves.flat(), true);
  const p = plot(c, X, Y, { xLabel: s.xLabel, yLabel: s.yLabel, bottom, yText: short(c) });
  const g = series(c);
  data.forEach((d, i) => {
    const top = at.map((v, j): [number, number] => [p.x(v), p.y(curves[i][j])]);
    const e = svgEl('g', { 'data-series': d.name }, g);
    const fill = svgEl(
      'path',
      {
        d: areaPath(
          top,
          top.map(([x]): [number, number] => [x, p.B]),
        ),
        fill: d.color,
        'fill-opacity': 0.18,
      },
      e,
    );
    const line = svgEl('path', { d: curvePath(top), fill: 'none', stroke: d.color, 'stroke-width': 2 }, e);
    grow(c, fill, 0, p.B, 'Y', i * 120, 700);
    trace(c, line, i * 120);
    if (!s.rug) return;
    const rug = svgEl(
      'path',
      {
        d: d.values.map((v) => `M${p.x(v).toFixed(1)} ${p.B}v-7`).join(''),
        stroke: d.color,
        'stroke-opacity': 0.6,
      },
      e,
    );
    appear(c, rug, 500 + i * 120);
  });
  guide(c, p, (v) => ({
    x: p.x(v),
    title: c.fmt(v),
    rows: data.map((d, i) => ({ color: d.color, name: d.name, value: short(c)(kde(d.values, [v], h[i])[0]) })),
  }));
  // The median of each group, as a thin mark on its curve.
  data.forEach((d, i) => {
    const m = quantile(
      [...d.values].sort((a, b) => a - b),
      0.5,
    );
    svgEl(
      'line',
      {
        x1: p.x(m),
        x2: p.x(m),
        y1: p.B,
        y2: p.y(kde(d.values, [m], h[i])[0]),
        stroke: d.color,
        'stroke-dasharray': '3 3',
        'pointer-events': 'none',
      },
      g,
    );
  });
}

export const density: ChartDefinition<DensitySpec> = {
  draw,
  describe: (s) =>
    s.data
      .map((d) => {
        const v = d.values.filter(Number.isFinite);
        return `${d.name}: ${v.length} values, mean ${Math.round(mean(v) * 100) / 100}`;
      })
      .join(', '),
  table: sampleTable,
};
