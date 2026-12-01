import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { boxStats, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { BarcodeSpec } from '../../specs/comparison.ts';
import { grow, row, rowFrame, series, ticksAcross, tips } from '../shared.ts';

const clean = (v: number[]) => (v ?? []).filter(Number.isFinite);

function draw(c: Ctx, s: BarcodeSpec): void {
  const f = rowFrame(
    c,
    s.data.map((d) => d.name),
    niceDomain(
      s.data.flatMap((d) => clean(d.values)),
      { count: ticksAcross(c) },
    ),
  );
  const g = series(c);
  const h = Math.max(3, Math.min(30, f.step * 0.66));
  s.data.forEach((d, i) => {
    const y = f.middle(i);
    const values = clean(d.values);
    const color = c.color(d.name, d.color, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    // an invisible band makes the whole row easy to point at
    svgEl('rect', { x: f.L, y: y - f.step / 2, width: f.R - f.L, height: f.step, fill: 'transparent' }, e);
    const path = values.map((v) => `M${f.x(v).toFixed(1)} ${(y - h / 2).toFixed(1)}v${h.toFixed(1)}`).join('');
    if (path) svgEl('path', { d: path, stroke: color, 'stroke-width': 1.5, 'stroke-opacity': 0.6 }, e);
    const st = boxStats(values);
    if (values.length && s.median !== false)
      svgEl(
        'line',
        {
          x1: f.x(st.median),
          x2: f.x(st.median),
          y1: y - h / 2 - 3,
          y2: y + h / 2 + 3,
          stroke: c.theme.strong,
          'stroke-width': 3,
          'stroke-linecap': 'round',
          'data-part': 'median',
        },
        e,
      );
    grow(c, e, 0, y, 'Y', i * 70, 500);
    tips(
      c,
      e,
      d.name,
      values.length
        ? [
            { color, name: 'Values', value: String(values.length) },
            row(c, undefined, 'Min', Math.min(...values)),
            row(c, c.theme.strong, 'Median', st.median),
            row(c, undefined, 'Max', Math.max(...values)),
          ]
        : [],
    );
  });
}

export const barcode: ChartDefinition<BarcodeSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name}: ${clean(d.values).length} values`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.flatMap((d) => clean(d.values).map((v) => [d.name, v]))],
};
