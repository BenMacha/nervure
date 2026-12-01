import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { QQSpec } from '../../specs/distribution.ts';
import { grow, row, series, tips, trace } from '../shared.ts';
import { normalQuantile, quantile } from './math.ts';
import { groupLegend, plot, xDomain, yDomain } from './plot.ts';
import { clean, sampleTable, sampleText } from './samples.ts';

/** Each sorted value against the normal quantile of its rank, and the line through the quartiles. */
function pairs(values: number[]) {
  const v = [...values].sort((a, b) => a - b);
  const n = v.length;
  const points = v.map((y, i) => ({ z: normalQuantile((i + 0.625) / (n + 0.25)), y }));
  const z1 = normalQuantile(0.25);
  const slope = (quantile(v, 0.75) - quantile(v, 0.25)) / (2 * -z1);
  return { points, line: (z: number) => quantile(v, 0.5) + slope * z };
}

function draw(c: Ctx, s: QQSpec): void {
  const all = clean(c, s.data);
  const bottom = groupLegend(c, all, s.legend !== false);
  const data = all.filter((d) => d.values.length && !c.hidden.has(d.name)).map((d) => ({ ...d, ...pairs(d.values) }));
  if (!data.length) return;
  const zs = data.flatMap((d) => d.points.map((p) => p.z));
  const X = xDomain(c, zs);
  const Y = yDomain(c, [
    ...data.flatMap((d) => d.points.map((p) => p.y)),
    ...data.flatMap((d) => [d.line(Math.min(...zs)), d.line(Math.max(...zs))]),
  ]);
  const p = plot(c, X, Y, {
    xLabel: s.xLabel ?? 'Normal quantiles',
    yLabel: s.yLabel,
    bottom,
    inset: 6,
  });
  const g = series(c);
  const r = Math.max(1.5, Math.min(4, (p.R - p.L) / Math.max(1, zs.length) / 1.2));
  data.forEach((d, i) => {
    const e = svgEl('g', { 'data-series': d.name }, g);
    const [a, b] = [Math.min(...zs), Math.max(...zs)];
    const line = svgEl(
      'line',
      {
        x1: p.x(a),
        x2: p.x(b),
        y1: p.y(d.line(a)),
        y2: p.y(d.line(b)),
        stroke: d.color,
        'stroke-width': 1.5,
        'stroke-dasharray': '6 4',
      },
      e,
    );
    trace(c, line, 300 + i * 120);
    tips(c, line, d.name, [{ name: 'Normal line through the quartiles' }]);
    d.points.forEach((q, k) => {
      const dot = svgEl(
        'circle',
        {
          cx: p.x(q.z),
          cy: p.y(q.y),
          r,
          fill: d.color,
          'fill-opacity': 0.75,
          stroke: c.theme.surface,
          'stroke-width': 0.8,
        },
        e,
      );
      grow(c, dot, p.x(q.z), p.y(q.y), '', Math.min(700, k * 8 + i * 100), 300);
      tips(c, dot, d.name, [row(c, d.color, 'value', q.y), { name: 'normal quantile', value: q.z.toFixed(2) }]);
    });
  });
}

export const qq: ChartDefinition<QQSpec> = { draw, describe: sampleText, table: sampleTable };
