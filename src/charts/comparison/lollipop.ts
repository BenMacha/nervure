import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { niceDomain } from '../../core/scale.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { LollipopSpec } from '../../specs/comparison.ts';
import { series, grow, tips, row, rowFrame, ticksAcross } from '../shared.ts';

function draw(c: Ctx, s: LollipopSpec): void {
  const data = s.data.map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  const values = data.map((d) => d.value);
  const g = series(c);
  if (s.horizontal) {
    const f = rowFrame(
      c,
      data.map((d) => d.name),
      niceDomain(values, { zero: true, count: ticksAcross(c) }),
    );
    const zero = f.x(0);
    data.forEach((d, i) => {
      const e = svgEl('g', { 'data-series': d.name }, g);
      svgEl(
        'line',
        { x1: zero, x2: f.x(d.value), y1: f.middle(i), y2: f.middle(i), stroke: d.color, 'stroke-width': 2 },
        e,
      );
      svgEl('circle', { cx: f.x(d.value), cy: f.middle(i), r: 6, fill: d.color }, e);
      grow(c, e, zero, 0, 'X', i * 40);
      tips(c, e, d.name, [row(c, d.color, '', d.value)]);
    });
    return;
  }
  const f = categoryFrame(
    c,
    data.map((d) => d.name),
    niceDomain(values, { zero: true, count: ticksFor(c) }),
  );
  const zero = f.y(0);
  data.forEach((d, i) => {
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl(
      'line',
      { x1: f.centre(i), x2: f.centre(i), y1: zero, y2: f.y(d.value), stroke: d.color, 'stroke-width': 2 },
      e,
    );
    svgEl('circle', { cx: f.centre(i), cy: f.y(d.value), r: 6, fill: d.color }, e);
    grow(c, e, 0, zero, 'Y', i * 40);
    tips(c, e, d.name, [row(c, d.color, '', d.value)]);
  });
}

export const lollipop: ChartDefinition<LollipopSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
