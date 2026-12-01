import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import { curvePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { boxStats, niceDomain } from '../../core/scale.ts';
import { density, range } from '../../core/stats.ts';
import type { ViolinSpec } from '../../specs/distribution.ts';
import { grow, row, series, tips } from '../shared.ts';
import { clean, sampleTable, sampleText } from './samples.ts';

function draw(c: Ctx, s: ViolinSpec): void {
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
  const half = Math.min(70, f.band * 0.42);
  data.forEach((d, i) => {
    if (!d.values.length) return;
    const at = range(Math.min(...d.values), Math.max(...d.values), 40);
    const k = density(d.values, at);
    const most = Math.max(...k) || 1;
    const x = f.centre(i);
    const b = boxStats(d.values);
    const right = at.map((v, j): [number, number] => [x + (k[j] * half) / most, f.y(v)]);
    const left = at.map((v, j): [number, number] => [x - (k[j] * half) / most, f.y(v)]).reverse();
    const e = svgEl(
      'path',
      {
        d: `${curvePath([...right, ...left])}Z`,
        fill: d.color,
        'fill-opacity': 0.3,
        stroke: d.color,
        'stroke-width': 1.5,
        'data-series': d.name,
      },
      g,
    );
    grow(c, e, x, 0, 'X', i * 90, 600);
    svgEl(
      'line',
      {
        x1: x,
        x2: x,
        y1: f.y(b.q1),
        y2: f.y(b.q3),
        stroke: d.color,
        'stroke-width': 5,
        'stroke-linecap': 'round',
        'pointer-events': 'none',
      },
      g,
    );
    svgEl(
      'circle',
      {
        cx: x,
        cy: f.y(b.median),
        r: 4,
        fill: c.theme.surface,
        stroke: d.color,
        'stroke-width': 1.5,
        'pointer-events': 'none',
      },
      g,
    );
    tips(c, e, d.name, [
      row(c, d.color, 'median', b.median),
      row(c, undefined, 'q1', b.q1),
      row(c, undefined, 'q3', b.q3),
    ]);
  });
}

export const violin: ChartDefinition<ViolinSpec> = { draw, describe: sampleText, table: sampleTable };
