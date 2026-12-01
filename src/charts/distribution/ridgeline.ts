import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { areaPath, curvePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { boxStats, niceDomain } from '../../core/scale.ts';
import { density, range } from '../../core/stats.ts';
import type { RidgelineSpec } from '../../specs/distribution.ts';
import { grow, row, rowFrame, series, ticksAcross, tips } from '../shared.ts';
import { clean, sampleTable, sampleText } from './samples.ts';

function draw(c: Ctx, s: RidgelineSpec): void {
  const data = clean(c, s.data);
  const domain = niceDomain(
    data.flatMap((d) => d.values),
    { count: ticksAcross(c) },
  );
  const f = rowFrame(
    c,
    data.map((d) => d.name),
    domain,
    { top: 20 },
  );
  const g = series(c);
  const at = range(domain.min, domain.max, 80);
  const curves = data.map((d) => density(d.values, at));
  const most = Math.max(...curves.flat(), 1e-9);
  const height = f.step * 1.9;
  data.forEach((d, i) => {
    const base = f.middle(i) + f.step / 2;
    const top = at.map((v, j): [number, number] => [f.x(v), base - (curves[i][j] / most) * height]);
    const floor = top.map(([x]): [number, number] => [x, base]);
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl('path', { d: areaPath(top, floor), fill: c.theme.surface }, e);
    svgEl('path', { d: areaPath(top, floor), fill: d.color, 'fill-opacity': 0.35 }, e);
    svgEl('path', { d: curvePath(top), fill: 'none', stroke: d.color, 'stroke-width': 1.6 }, e);
    grow(c, e, 0, base, 'Y', i * 90, 600);
    tips(c, e, d.name, [row(c, d.color, 'median', boxStats(d.values).median)]);
  });
}

export const ridgeline: ChartDefinition<RidgelineSpec> = { draw, describe: sampleText, table: sampleTable };
