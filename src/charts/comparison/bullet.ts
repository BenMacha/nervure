import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { BulletSpec } from '../../specs/comparison.ts';
import { series, grow, tips, row, rowFrame, ticksAcross } from '../shared.ts';

function draw(c: Ctx, s: BulletSpec): void {
  const domain = niceDomain(
    s.data.flatMap((d) => [d.value, d.target ?? 0, ...(d.ranges ?? [])]),
    { zero: true, count: ticksAcross(c) },
  );
  const f = rowFrame(
    c,
    s.data.map((d) => d.name),
    domain,
  );
  const g = series(c);
  const h = Math.min(34, f.step * 0.62);
  s.data.forEach((d, i) => {
    const y = f.middle(i);
    const color = c.color(d.name, d.color, i);
    const ends = [...(d.ranges ?? [domain.max])].sort((a, b) => b - a);
    ends.forEach((end, k) => {
      svgEl(
        'rect',
        {
          x: f.L,
          y: y - h / 2,
          width: Math.max(0, f.x(end) - f.L),
          height: h,
          rx: 2,
          fill: c.theme.muted,
          'fill-opacity': 0.12 + 0.12 * k,
        },
        g,
      );
    });
    const e = svgEl(
      'rect',
      {
        x: f.L,
        y: y - h * 0.2,
        width: Math.max(0, f.x(d.value) - f.L),
        height: h * 0.4,
        rx: 2,
        fill: color,
        'data-series': d.name,
      },
      g,
    );
    grow(c, e, f.L, 0, 'X', i * 90, 700);
    if (d.target !== undefined)
      svgEl(
        'line',
        {
          x1: f.x(d.target),
          x2: f.x(d.target),
          y1: y - h * 0.38,
          y2: y + h * 0.38,
          stroke: c.theme.strong,
          'stroke-width': 3,
          'data-part': 'target',
        },
        g,
      );
    tips(c, e, d.name, [
      row(c, color, '', d.value),
      ...(d.target !== undefined ? [row(c, undefined, 'target', d.target)] : []),
    ]);
  });
}

export const bullet: ChartDefinition<BulletSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value', 'Target'], ...s.data.map((d) => [d.name, d.value, d.target ?? null])],
};
