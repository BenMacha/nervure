import { legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { WaffleSpec } from '../../specs/comparison.ts';
import { series, appear, tips, percent } from '../shared.ts';

/** Cells of each share: whole numbers that add up to `cells`. */
export function shareCells(values: number[], cells: number): number[] {
  const total = values.reduce((t, v) => t + Math.max(0, v), 0);
  if (!total) return values.map(() => 0);
  const exact = values.map((v) => (Math.max(0, v) / total) * cells);
  const out = exact.map(Math.floor);
  let left = cells - out.reduce((a, b) => a + b, 0);
  exact
    .map((v, i) => ({ i, rest: v - Math.floor(v) }))
    .sort((a, b) => b.rest - a.rest)
    .forEach(({ i }) => {
      if (left > 0) {
        out[i]++;
        left--;
      }
    });
  return out;
}

function draw(c: Ctx, s: WaffleSpec): void {
  const all = s.data.map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  const data = all.filter((d) => !c.hidden.has(d.name));
  const total = data.reduce((t, d) => t + Math.max(0, d.value), 0);
  const bottom = legend(
    c,
    all.map((d) => ({
      name: d.name,
      color: d.color,
      value: c.hidden.has(d.name) ? undefined : percent(c, d.value, total),
    })),
    true,
  );
  const n = Math.max(2, Math.min(30, Math.round(s.size ?? 10)));
  const cell = Math.max(2.5, Math.min(c.w, c.h - bottom) / n);
  const x0 = (c.w - cell * n) / 2;
  const g = series(c);
  let at = 0;
  shareCells(
    data.map((d) => d.value),
    n * n,
  ).forEach((count, k) => {
    for (let i = 0; i < count; i++, at++) {
      const d = data[k];
      const e = svgEl(
        'rect',
        {
          x: x0 + (at % n) * cell + 1,
          y: (n - 1 - Math.floor(at / n)) * cell + 1,
          width: cell - 2,
          height: cell - 2,
          rx: cell * 0.14,
          fill: d.color,
          'data-series': d.name,
        },
        g,
      );
      appear(c, e, at * 8, 250);
      tips(c, e, d.name, [{ color: d.color, name: '', value: `${c.fmt(d.value)} (${percent(c, d.value, total)})` }]);
    }
  });
}

export const waffle: ChartDefinition<WaffleSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
