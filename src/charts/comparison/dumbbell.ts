import { legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { DumbbellSpec } from '../../specs/comparison.ts';
import { series, grow, tips, row, rowFrame, ticksAcross } from '../shared.ts';

function draw(c: Ctx, s: DumbbellSpec): void {
  const names = [s.fromName ?? 'From', s.toName ?? 'To'];
  const colors = names.map((n, i) => c.color(n, undefined, i));
  const bottom = legend(
    c,
    names.map((name, i) => ({ name, color: colors[i] })),
  );
  const inner = { ...c, h: Math.max(40, c.h - bottom) };
  const f = rowFrame(
    inner,
    s.data.map((d) => d.name),
    niceDomain(
      s.data.flatMap((d) => [d.from, d.to]),
      { count: ticksAcross(c) },
    ),
  );
  const g = series(c);
  s.data.forEach((d, i) => {
    const y = f.middle(i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl(
      'line',
      { x1: f.x(d.from), x2: f.x(d.to), y1: y, y2: y, stroke: c.theme.muted, 'stroke-width': 3, 'stroke-opacity': 0.5 },
      e,
    );
    [d.from, d.to].forEach((v, k) => {
      svgEl('circle', { cx: f.x(v), cy: y, r: 6, fill: colors[k], stroke: c.theme.halo, 'stroke-width': 1.5 }, e);
    });
    grow(c, e, f.x(d.from), y, 'X', i * 60);
    tips(c, e, d.name, [row(c, colors[0], names[0], d.from), row(c, colors[1], names[1], d.to)]);
  });
}

export const dumbbell: ChartDefinition<DumbbellSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.from} to ${d.to}`).join(', '),
  table: (s) => [['Name', s.fromName ?? 'From', s.toName ?? 'To'], ...s.data.map((d) => [d.name, d.from, d.to])],
};
