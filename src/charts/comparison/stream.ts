import { hover, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { areaPath } from '../../core/path.ts';
import { labelStride } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { StreamSpec } from '../../specs/comparison.ts';
import { series, grow, row } from '../shared.ts';

function draw(c: Ctx, s: StreamSpec): void {
  const all = s.series.map((x, i) => ({ ...x, color: c.color(x.name, x.color, i) }));
  const list = all.filter((x) => !c.hidden.has(x.name));
  const bottom = legend(c, all, true);
  const n = s.categories.length;
  if (!n) return;
  const sums = s.categories.map((_, i) => list.reduce((t, x) => t + Math.max(0, x.data[i] ?? 0), 0));
  const most = Math.max(...sums, 1);
  const B = c.h - bottom - 24;
  const x = (i: number) => (n === 1 ? c.w / 2 : 8 + ((c.w - 16) * i) / (n - 1));
  const k = (B - 8) / most;
  const g = series(c);
  const base = sums.map((v) => B / 2 - (v * k) / 2);
  list.forEach((m, j) => {
    const top = base.map((y, i): [number, number] => [x(i), y]);
    const low = base.map((y, i): [number, number] => {
      base[i] = y + Math.max(0, m.data[i] ?? 0) * k;
      return [x(i), base[i]];
    });
    const e = svgEl(
      'path',
      {
        d: areaPath(top, low, 'smooth'),
        fill: m.color,
        stroke: c.theme.halo,
        'stroke-width': 0.8,
        'data-series': m.name,
      },
      g,
    );
    grow(c, e, 0, B / 2, 'Y', j * 70, 700);
    hover(
      c,
      e,
      (px, py) => {
        const i = Math.max(0, Math.min(n - 1, Math.round(((px - 8) / Math.max(1, c.w - 16)) * (n - 1))));
        e.setAttribute('opacity', '0.82');
        c.tip(px, py, s.categories[i], [row(c, m.color, m.name, m.data[i] ?? 0)]);
      },
      () => {
        e.removeAttribute('opacity');
      },
    );
  });
  const every = labelStride(n, c.w, 14 + Math.max(0, ...s.categories.map((t) => textWidth(t, 12, c.theme.font))));
  s.categories.forEach((t, i) => {
    if (i % every === 0) text(c, Math.max(14, Math.min(c.w - 14, x(i))), B + 18, t, g, { anchor: 'middle' });
  });
}

export const stream: ChartDefinition<StreamSpec> = {
  draw,
  describe: (s) => s.series.map((x) => x.name).join(', '),
  table: (s) => [
    ['', ...s.series.map((x) => x.name)],
    ...s.categories.map((k, i) => [k, ...s.series.map((x) => x.data[i] ?? null)]),
  ],
};
