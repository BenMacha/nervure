import { inkOn, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { MarimekkoSpec } from '../../specs/comparison.ts';
import { series, appear, tips, row, percent } from '../shared.ts';

function draw(c: Ctx, s: MarimekkoSpec): void {
  const all = s.series.map((x, i) => ({ ...x, color: c.color(x.name, x.color, i) }));
  const list = all.filter((x) => !c.hidden.has(x.name));
  const bottom = legend(c, all, true);
  const sums = s.columns.map((_, j) => list.reduce((t, x) => t + Math.max(0, x.data[j] ?? 0), 0));
  const total = sums.reduce((a, b) => a + b, 0);
  if (!total) return;
  const B = c.h - bottom - 24;
  const g = series(c);
  let x = 0;
  s.columns.forEach((name, j) => {
    const w = (sums[j] / total) * c.w;
    let y = B;
    list.forEach((m, k) => {
      const v = Math.max(0, m.data[j] ?? 0);
      const h = sums[j] ? (v / sums[j]) * B : 0;
      y -= h;
      if (h <= 0 || w <= 0) return;
      const e = svgEl(
        'rect',
        {
          x: x + 0.75,
          y: y + 0.75,
          width: Math.max(0.5, w - 1.5),
          height: Math.max(0.5, h - 1.5),
          fill: m.color,
          'data-series': m.name,
        },
        g,
      );
      appear(c, e, (j + k) * 60);
      const label = percent(c, v, sums[j]);
      if (w > textWidth(label, 11, c.theme.font) + 8 && h > 16)
        text(c, x + w / 2, y + h / 2 + 4, label, g, { anchor: 'middle', size: 11, fill: inkOn(m.color) }).setAttribute(
          'pointer-events',
          'none',
        );
      tips(c, e, `${name}, ${m.name}`, [row(c, m.color, '', v), { name: label }]);
    });
    text(c, x + w / 2, B + 17, fit(name, w - 4, 12, c.theme.font), g, { anchor: 'middle' });
    x += w;
  });
}

export const marimekko: ChartDefinition<MarimekkoSpec> = {
  draw,
  describe: (s) => s.series.map((x) => x.name).join(', '),
  table: (s) => [
    ['', ...s.series.map((x) => x.name)],
    ...s.columns.map((k, i) => [k, ...s.series.map((x) => x.data[i] ?? null)]),
  ],
};
