import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { EcdfSpec } from '../../specs/distribution.ts';
import { percent, series, trace } from '../shared.ts';
import { groupLegend, guide, plot, xDomain } from './plot.ts';
import { clean, sampleTable, sampleText } from './samples.ts';

/** Share of a sorted sample at or below v. */
const below = (sorted: number[], v: number): number => {
  let k = 0;
  while (k < sorted.length && sorted[k] <= v) k++;
  return k;
};

function draw(c: Ctx, s: EcdfSpec): void {
  const all = clean(c, s.data);
  const bottom = groupLegend(c, all, s.legend !== false);
  const data = all
    .filter((d) => d.values.length && !c.hidden.has(d.name))
    .map((d) => ({ ...d, sorted: [...d.values].sort((a, b) => a - b) }));
  const values = data.flatMap((d) => d.values);
  if (!values.length) return;
  const X = xDomain(c, values);
  const Y = niceDomain([0, 1], { count: Math.max(2, Math.min(4, Math.floor(c.h / 60))) });
  const p = plot(c, X, Y, {
    xLabel: s.xLabel,
    yLabel: s.yLabel,
    bottom,
    yText: (v) => `${Math.round(v * 100)} %`,
  });
  const g = series(c);
  data.forEach((d, i) => {
    const n = d.sorted.length;
    const d0 = `M${p.L} ${p.y(0)}`;
    const steps = d.sorted.map((v, k) => `H${p.x(v).toFixed(1)}V${p.y((k + 1) / n).toFixed(1)}`).join('');
    const line = svgEl(
      'path',
      {
        d: `${d0}${steps}H${p.R}`,
        fill: 'none',
        stroke: d.color,
        'stroke-width': 2,
        'stroke-linejoin': 'round',
        'data-series': d.name,
      },
      g,
    );
    trace(c, line, i * 150, 1100);
  });
  guide(c, p, (v) => ({
    x: p.x(v),
    title: `≤ ${c.fmt(v)}`,
    rows: data.map((d) => ({
      color: d.color,
      name: d.name,
      value: percent(c, below(d.sorted, v), d.sorted.length),
    })),
  }));
}

export const ecdf: ChartDefinition<EcdfSpec> = { draw, describe: sampleText, table: sampleTable };
