import { hover, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { areaPath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { HorizonSpec } from '../../specs/comparison.ts';
import { series, appear, row, rowFrame } from '../shared.ts';

function draw(c: Ctx, s: HorizonSpec): void {
  const n = s.categories.length;
  const bands = Math.max(1, Math.min(6, s.bands ?? 3));
  const f = rowFrame(
    c,
    s.series.map((x) => x.name),
    { min: 0, max: Math.max(1, n - 1), ticks: [] },
    { axis: false },
  );
  const g = series(c);
  const most = Math.max(...s.series.flatMap((x) => x.data.map(Math.abs)), 1e-9);
  const slice = most / bands;
  const h = f.step - 4;
  s.series.forEach((m, k) => {
    const floor = f.middle(k) + h / 2;
    const e = svgEl('g', { 'data-series': m.name }, g);
    svgEl('rect', { x: f.L, y: floor - h, width: f.R - f.L, height: h, fill: c.theme.grid, 'fill-opacity': 0.25 }, e);
    for (const sign of [1, -1])
      for (let b = 0; b < bands; b++) {
        const color = sign > 0 ? (s.up ?? '#2a9d8f') : (s.down ?? '#d1495b');
        const top = m.data.map((v, i): [number, number] => [
          f.x(i),
          floor - (Math.max(0, Math.min(slice, v * sign - b * slice)) / slice) * h,
        ]);
        if (top.every(([, y]) => y === floor)) continue;
        svgEl(
          'path',
          {
            d: areaPath(
              top,
              top.map(([x]): [number, number] => [x, floor]),
            ),
            fill: color,
            'fill-opacity': 0.28 + (0.5 * b) / bands,
          },
          e,
        );
      }
    appear(c, e, k * 80);
    hover(c, e, (px, py) => {
      const i = Math.max(0, Math.min(n - 1, Math.round(((px - f.L) / Math.max(1, f.R - f.L)) * (n - 1))));
      c.tip(px, py, s.categories[i], [row(c, undefined, m.name, m.data[i] ?? 0)]);
    });
  });
}

export const horizon: ChartDefinition<HorizonSpec> = {
  draw,
  describe: (s) => s.series.map((x) => x.name).join(', '),
  table: (s) => [
    ['', ...s.series.map((x) => x.name)],
    ...s.categories.map((k, i) => [k, ...s.series.map((x) => x.data[i] ?? null)]),
  ],
};
