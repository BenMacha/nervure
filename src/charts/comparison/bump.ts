import { inkOn, isNum, text, type Ctx, type Row } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { curvePath } from '../../core/path.ts';
import { labelStride } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { BumpSpec } from '../../specs/comparison.ts';
import { series, trace, tips, row } from '../shared.ts';

function draw(c: Ctx, s: BumpSpec): void {
  const F = c.theme.font;
  const n = Math.max(1, s.categories.length);
  const most = Math.max(1, ...s.series.flatMap((x) => x.ranks.filter(isNum)));
  const room = 12 + Math.min(c.w * 0.25, Math.max(0, ...s.series.map((x) => textWidth(x.name, 11, F))));
  const L = 24;
  const R = c.w - room - 12;
  const x = (i: number) => (n === 1 ? (L + R) / 2 : L + ((R - L) * i) / (n - 1));
  const y = (rank: number) => 18 + ((rank - 0.5) / most) * (c.h - 46);
  const g = series(c);
  const r = Math.min(12, (c.h - 46) / most / 2.4);
  const every = labelStride(n, R - L, 12 + Math.max(0, ...s.categories.map((k) => textWidth(k, 12, F))));
  s.categories.forEach((k, i) => {
    if (i % every === 0) text(c, x(i), c.h - 6, k, g, { anchor: 'middle' });
  });
  s.series.forEach((m, k) => {
    const color = c.color(m.name, m.color, k);
    const points = m.ranks.slice(0, n).map((v, i): [number, number] | null => (isNum(v) ? [x(i), y(v)] : null));
    const e = svgEl('g', { 'data-series': m.name }, g);
    trace(
      c,
      svgEl(
        'path',
        {
          d: curvePath(points, 'smooth'),
          fill: 'none',
          stroke: color,
          'stroke-width': Math.max(2, r * 0.5),
          'stroke-linejoin': 'round',
        },
        e,
      ),
      k * 80,
    );
    points.forEach((p, i) => {
      if (!p) return;
      svgEl('circle', { cx: p[0], cy: p[1], r, fill: color, stroke: c.theme.halo, 'stroke-width': 1.5 }, e);
      if (r > 7)
        text(c, p[0], p[1] + 4, String(m.ranks[i]), e, { anchor: 'middle', size: 11, weight: 600, fill: inkOn(color) });
    });
    const last = points.at(-1);
    if (last) text(c, last[0] + r + 6, last[1] + 4, fit(m.name, room, 11, F), e, { size: 11 });
    tips(
      c,
      e,
      m.name,
      s.categories.flatMap((k2, i): Row[] => (isNum(m.ranks[i]) ? [row(c, color, k2, m.ranks[i])] : [])),
    );
  });
}

export const bump: ChartDefinition<BumpSpec> = {
  draw,
  describe: (s) => s.series.map((x) => x.name).join(', '),
  table: (s) => [
    ['', ...s.series.map((x) => x.name)],
    ...s.categories.map((k, i) => [k, ...s.series.map((x) => x.ranks[i] ?? null)]),
  ],
};
