import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TernarySpec } from '../../specs/grid.ts';
import { series, grow, tips, percent } from '../shared.ts';

function draw(c: Ctx, s: TernarySpec): void {
  const side = Math.max(20, Math.min(c.w - 90, (c.h - 44) / 0.866));
  const x0 = (c.w - side) / 2;
  const base = (c.h + side * 0.866) / 2;
  const at = ([a, b, d]: readonly [number, number, number]): [number, number] => {
    const t = a + b + d || 1;
    return [x0 + ((d + a / 2) / t) * side, base - (a / t) * side * 0.866];
  };
  const path = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  for (let k = 1; k < 5; k++) {
    const v = k * 20;
    const w = 100 - v;
    (
      [
        [
          [v, w, 0],
          [v, 0, w],
        ],
        [
          [w, v, 0],
          [0, v, w],
        ],
        [
          [0, w, v],
          [w, 0, v],
        ],
      ] as [[number, number, number], [number, number, number]][]
    ).forEach((p) => {
      svgEl('path', { d: `M${path(p.map(at))}`, stroke: c.theme.grid }, back);
    });
    const [x, y] = at([v, w, 0]);
    text(c, x - 6, y + 3, String(v), back, { anchor: 'end', size: 9, fill: c.theme.muted });
    const [p, q] = at([0, v, w]);
    text(c, p, q + 13, String(w), back, { anchor: 'middle', size: 9, fill: c.theme.muted });
    const [m, n] = at([w, 0, v]);
    text(c, m + 6, n + 3, String(v), back, { size: 9, fill: c.theme.muted });
  }
  svgEl(
    'path',
    { d: `M${path([at([1, 0, 0]), at([0, 1, 0]), at([0, 0, 1])])}Z`, fill: 'none', stroke: c.theme.muted },
    back,
  );
  text(c, c.w / 2, base - side * 0.866 - 8, s.axes[0], back, { anchor: 'middle', weight: 600, fill: c.theme.strong });
  text(c, x0, base + 27, s.axes[1], back, { anchor: 'middle', weight: 600, fill: c.theme.strong });
  text(c, x0 + side, base + 27, s.axes[2], back, { anchor: 'middle', weight: 600, fill: c.theme.strong });
  const g = series(c);
  s.data.forEach((d, i) => {
    const [x, y] = at(d.values);
    const color = c.color(d.name, d.color, i);
    const e = svgEl(
      'circle',
      {
        cx: x,
        cy: y,
        r: 6,
        fill: color,
        'fill-opacity': 0.8,
        stroke: c.theme.halo,
        'stroke-width': 1.5,
        'data-series': d.name,
      },
      g,
    );
    grow(c, e, x, y, '', Math.min(700, i * 40));
    const t = d.values.reduce((a, b) => a + b, 0);
    tips(
      c,
      e,
      d.name,
      s.axes.map((a, k) => ({ color: k ? undefined : color, name: a, value: percent(c, d.values[k], t) })),
    );
  });
}

export const ternary: ChartDefinition<TernarySpec> = {
  draw,
  describe: (s) => `${s.data.length} points, ${s.axes.join(', ')}`,
  table: (s) => [['Name', ...s.axes], ...s.data.map((d) => [d.name, ...d.values])],
};
