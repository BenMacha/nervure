import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { barPath, curvePath } from '../../core/path.ts';
import { niceDomain } from '../../core/scale.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ParetoSpec } from '../../specs/comparison.ts';
import { series, grow, trace, tips, row, percent } from '../shared.ts';

function draw(c: Ctx, s: ParetoSpec): void {
  const data = [...s.data].filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  const total = data.reduce((t, d) => t + d.value, 0);
  if (!total) return;
  const inner = { ...c, w: c.w - 40 };
  const f = categoryFrame(
    inner,
    data.map((d) => d.name),
    {
      min: 0,
      max: total,
      ticks: niceDomain([total], { zero: true, count: ticksFor(c) }).ticks.filter((t) => t <= total),
    },
  );
  const g = series(c);
  const color = c.color('pareto', undefined, 0);
  const line = c.color('cumulated', undefined, 1);
  data.forEach((d, i) => {
    const e = svgEl(
      'path',
      {
        d: barPath(f.centre(i) - f.band * 0.38, f.y(d.value), f.band * 0.76, f.B - f.y(d.value), 4, 'top'),
        fill: d.color ?? color,
        'data-series': d.name,
      },
      g,
    );
    grow(c, e, 0, f.B, 'Y', i * 50);
    tips(c, e, d.name, [row(c, color, '', d.value), { name: percent(c, d.value, total) }]);
  });
  let sum = 0;
  const points = data.map((d, i): [number, number] => {
    sum += d.value;
    return [f.centre(i), f.y(sum)];
  });
  [0, 25, 50, 75, 100].forEach((p) => {
    text(c, f.R + 8, f.y((total * p) / 100) + 4, `${p} %`, f.back, { size: 11 });
  });
  const limit = s.threshold ?? 80;
  svgEl(
    'line',
    {
      x1: f.L,
      x2: f.R,
      y1: f.y((total * limit) / 100),
      y2: f.y((total * limit) / 100),
      stroke: c.theme.strong,
      'stroke-dasharray': '6 4',
      'data-part': 'line',
    },
    g,
  );
  trace(c, svgEl('path', { d: curvePath(points), fill: 'none', stroke: line, 'stroke-width': 2.2 }, g), 400);
  points.forEach(([x, y]) => {
    svgEl('circle', { cx: x, cy: y, r: 3.5, fill: line, stroke: c.theme.halo }, g);
  });
}

export const pareto: ChartDefinition<ParetoSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
