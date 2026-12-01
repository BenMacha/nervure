import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { areaPath, curvePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { boxStats, niceDomain } from '../../core/scale.ts';
import { range } from '../../core/stats.ts';
import type { RaincloudSpec } from '../../specs/distribution.ts';
import { appear, grow, row, rowFrame, series, ticksAcross, tips } from '../shared.ts';
import { jitter, kde } from './math.ts';
import { clean, sampleTable, sampleText } from './samples.ts';

/** Half a violin above each row, a box on the line, and the values falling below it. */
function draw(c: Ctx, s: RaincloudSpec): void {
  const data = clean(c, s.data);
  const domain = niceDomain(
    data.flatMap((d) => d.values),
    { count: ticksAcross(c) },
  );
  const f = rowFrame(
    c,
    data.map((d) => d.name),
    domain,
  );
  const g = series(c);
  const box = Math.max(2, Math.min(10, f.step * 0.1));
  data.forEach((d, i) => {
    if (!d.values.length) return;
    const e = svgEl('g', { 'data-series': d.name }, g);
    const base = f.middle(i) - box * 0.2;
    const lo = Math.min(...d.values);
    const hi = Math.max(...d.values);
    const at = range(lo, hi, 50);
    const k = kde(d.values, at);
    const most = Math.max(...k) || 1;
    const top = at.map((v, j): [number, number] => [f.x(v), base - box - (k[j] / most) * f.step * 0.36]);
    const cloud = svgEl(
      'path',
      {
        d: areaPath(
          top,
          top.map(([x]): [number, number] => [x, base - box]),
        ),
        fill: d.color,
        'fill-opacity': 0.3,
      },
      e,
    );
    svgEl(
      'path',
      { d: curvePath(top), fill: 'none', stroke: d.color, 'stroke-width': 1.5, 'pointer-events': 'none' },
      e,
    );
    grow(c, cloud, 0, base - box, 'Y', i * 100, 600);
    const b = boxStats(d.values);
    const stats = svgEl('g', {}, e);
    svgEl(
      'path',
      {
        d: `M${f.x(b.min)} ${base}H${f.x(b.q1)}M${f.x(b.q3)} ${base}H${f.x(b.max)}`,
        stroke: d.color,
        'stroke-width': 1.5,
      },
      stats,
    );
    svgEl(
      'rect',
      {
        x: f.x(b.q1),
        y: base - box / 2,
        width: Math.max(1, f.x(b.q3) - f.x(b.q1)),
        height: box,
        rx: Math.min(3, box / 2),
        fill: c.theme.surface,
        stroke: d.color,
        'stroke-width': 1.5,
      },
      stats,
    );
    svgEl(
      'line',
      {
        x1: f.x(b.median),
        x2: f.x(b.median),
        y1: base - box / 2,
        y2: base + box / 2,
        stroke: d.color,
        'stroke-width': 2.5,
      },
      stats,
    );
    grow(c, stats, f.x(b.median), base, 'X', 300 + i * 100, 500);
    const rows = [
      row(c, d.color, 'median', b.median),
      row(c, undefined, 'q1', b.q1),
      row(c, undefined, 'q3', b.q3),
      row(c, undefined, 'values', d.values.length),
    ];
    tips(c, cloud, d.name, rows);
    tips(c, stats, d.name, rows);
    const rain = Math.max(0, f.step * 0.32 - box);
    const r = Math.max(1, Math.min(3, f.step / 22));
    const drops = svgEl('g', {}, e);
    d.values.forEach((v, j) => {
      const dot = svgEl(
        'circle',
        {
          cx: f.x(v),
          cy: base + box + r + ((jitter(j, i) + 1) / 2) * rain,
          r,
          fill: d.color,
          'fill-opacity': 0.65,
        },
        drops,
      );
      tips(c, dot, d.name, [row(c, d.color, '', v)]);
    });
    appear(c, drops, 500 + i * 100, 500);
  });
}

export const raincloud: ChartDefinition<RaincloudSpec> = { draw, describe: sampleText, table: sampleTable };
