import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { StripSpec } from '../../specs/distribution.ts';
import { grow, row, series, tips } from '../shared.ts';
import { jitter, quantile } from './math.ts';
import { clean, sampleTable } from './samples.ts';

const median = (v: number[]) =>
  quantile(
    [...v].sort((a, b) => a - b),
    0.5,
  );

/** Every value of each category, spread a little sideways, and a bar at the median. */
function draw(c: Ctx, s: StripSpec): void {
  const data = clean(c, s.data);
  const domain = niceDomain(
    data.flatMap((d) => d.values),
    { count: ticksFor(c) },
  );
  const f = categoryFrame(
    c,
    data.map((d) => d.name),
    domain,
  );
  const g = series(c);
  const spread = Math.min(40, f.band * 0.28);
  const r = Math.max(1.5, Math.min(4, f.band / 16));
  data.forEach((d, i) => {
    if (!d.values.length) return;
    const e = svgEl('g', { 'data-series': d.name }, g);
    const x = f.centre(i);
    d.values.forEach((v, j) => {
      const cx = x + jitter(j, i) * spread;
      const dot = svgEl('circle', { cx, cy: f.y(v), r, fill: d.color, 'fill-opacity': 0.55 }, e);
      grow(c, dot, cx, f.y(v), '', Math.min(700, j * 6 + i * 80), 300);
      tips(c, dot, d.name, [row(c, d.color, '', v)]);
    });
    const m = median(d.values);
    const mark = svgEl(
      'line',
      {
        x1: x - spread - 6,
        x2: x + spread + 6,
        y1: f.y(m),
        y2: f.y(m),
        stroke: c.theme.strong,
        'stroke-width': 3,
        'stroke-linecap': 'round',
      },
      e,
    );
    grow(c, mark, x, f.y(m), 'X', 400 + i * 80, 500);
    tips(c, mark, d.name, [row(c, d.color, 'median', m), row(c, undefined, 'values', d.values.length)]);
  });
}

export const strip: ChartDefinition<StripSpec> = {
  draw,
  describe: (s) =>
    s.data
      .map((d) => {
        const v = d.values.filter(Number.isFinite);
        return `${d.name}: ${v.length} values${v.length ? `, median ${median(v)}` : ''}`;
      })
      .join(', '),
  table: sampleTable,
};
