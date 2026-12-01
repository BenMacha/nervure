import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ErrorBarSpec } from '../../specs/distribution.ts';
import { grow, row, series, tips } from '../shared.ts';

function draw(c: Ctx, s: ErrorBarSpec): void {
  const f = categoryFrame(
    c,
    s.data.map((d) => d.name),
    niceDomain(
      s.data.flatMap((d) => [d.value, d.low, d.high]),
      { count: ticksFor(c) },
    ),
  );
  const g = series(c);
  const half = Math.min(14, f.band * 0.2);
  s.data.forEach((d, i) => {
    const color = c.color(d.name, d.color, i);
    const x = f.centre(i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl(
      'path',
      {
        d: `M${x - half} ${f.y(d.high)}H${x + half}M${x} ${f.y(d.high)}V${f.y(d.low)}M${x - half} ${f.y(d.low)}H${x + half}`,
        stroke: color,
        'stroke-width': 1.8,
        fill: 'none',
      },
      e,
    );
    svgEl('circle', { cx: x, cy: f.y(d.value), r: 5, fill: color, stroke: c.theme.halo, 'stroke-width': 1.5 }, e);
    grow(c, e, x, f.y(d.value), 'Y', i * 70);
    tips(c, e, d.name, [
      row(c, color, '', d.value),
      row(c, undefined, 'low', d.low),
      row(c, undefined, 'high', d.high),
    ]);
  });
}

export const errorbar: ChartDefinition<ErrorBarSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Low', 'Value', 'High'], ...s.data.map((d) => [d.name, d.low, d.value, d.high])],
};
