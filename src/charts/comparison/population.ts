import { legend, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { barPath } from '../../core/path.ts';
import { labelStride, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PopulationSpec } from '../../specs/comparison.ts';
import { series, grow, tips, row } from '../shared.ts';

function draw(c: Ctx, s: PopulationSpec): void {
  const F = c.theme.font;
  const n = Math.max(1, s.categories.length);
  const sides = [s.left, s.right];
  const colors = sides.map((x, i) => c.color(x.name, x.color, i));
  const bottom = legend(
    c,
    sides.map((x, i) => ({ name: x.name, color: colors[i] })),
  );
  const most = niceDomain([...s.left.data, ...s.right.data], { zero: true, count: Math.max(2, Math.floor(c.w / 220)) });
  const gap = 12 + Math.max(0, ...s.categories.map((k) => textWidth(k, 11, F)));
  const mid = c.w / 2;
  const B = c.h - bottom - 26;
  const step = B / n;
  const half = Math.max(10, mid - gap / 2 - 10);
  const g = series(c);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  most.ticks.forEach((t) => {
    [-1, 1].forEach((k) => {
      const x = mid + k * (gap / 2 + (t / most.max) * half);
      svgEl('line', { x1: x, x2: x, y1: 0, y2: B, stroke: c.theme.grid }, back);
      text(c, x, B + 17, c.fmt(t), back, { anchor: 'middle', size: 10 });
    });
  });
  const every = labelStride(n, B, 13);
  s.categories.forEach((k, i) => {
    const y = B - (i + 1) * step;
    if (i % every === 0) text(c, mid, y + step / 2 + 4, k, g, { anchor: 'middle', size: 11 });
    sides.forEach((side, j) => {
      const v = Math.max(0, side.data[i] ?? 0);
      const w = (v / most.max) * half;
      const x0 = mid + (j ? gap / 2 : -gap / 2 - w);
      const e = svgEl(
        'path',
        {
          d: barPath(x0, y + step * 0.08, w, step * 0.84, 3, j ? 'right' : 'left'),
          fill: colors[j],
          'data-series': side.name,
        },
        g,
      );
      grow(c, e, mid + (j ? gap / 2 : -gap / 2), 0, 'X', i * 30);
      tips(c, e, k, [row(c, colors[j], side.name, v)]);
    });
  });
}

export const population: ChartDefinition<PopulationSpec> = {
  draw,
  describe: (s) => `${s.left.name}, ${s.right.name} (${s.categories.length})`,
  table: (s) => [
    ['', s.left.name, s.right.name],
    ...s.categories.map((k, i) => [k, s.left.data[i] ?? null, s.right.data[i] ?? null]),
  ],
};
