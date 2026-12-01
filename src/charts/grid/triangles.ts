import { inkOn, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TrianglesSpec } from '../../specs/grid.ts';
import { series, grow, tips, row, centred } from '../shared.ts';

function draw(c: Ctx, s: TrianglesSpec): void {
  const n = s.data.length;
  if (!n) return;
  const columns = Math.max(1, s.columns ?? Math.ceil(Math.sqrt((n * 2 * c.w) / Math.max(1, c.h))));
  const rows = Math.ceil(n / columns);
  const side = Math.max(4, Math.min((c.w * 2) / (columns + 1), c.h / rows / 0.866));
  const h = side * 0.866;
  const left = (c.w - ((columns + 1) * side) / 2) / 2;
  const top = (c.h - rows * h) / 2;
  const most = Math.max(1, ...s.data.map((d) => d.value));
  const g = series(c);
  s.data.forEach((d, i) => {
    const col = i % columns;
    const line = Math.floor(i / columns);
    const up = (col + line) % 2 === 0;
    const x = left + (col * side) / 2;
    const y = top + line * h;
    const color = c.color(d.color ? d.name : 'triangles', d.color ?? s.color, 0);
    const m = 1.5;
    const cx = x + side / 2;
    const cy = up ? y + (h * 2) / 3 : y + h / 3;
    const e = svgEl(
      'path',
      {
        d: up
          ? `M${x + m * 1.7} ${y + h - m}H${x + side - m * 1.7}L${cx} ${y + m * 1.8}Z`
          : `M${x + m * 1.7} ${y + m}H${x + side - m * 1.7}L${cx} ${y + h - m * 1.8}Z`,
        fill: color,
        'fill-opacity': 0.15 + 0.85 * (Math.max(0, d.value) / most),
        'data-series': d.name,
      },
      g,
    );
    grow(c, e, cx, cy, '', Math.min(800, i * 35));
    tips(c, e, d.name, [row(c, color, '', d.value)]);
    if (side > 54) {
      const ink = d.value / most > 0.6 ? inkOn(color) : c.theme.strong;
      centred(c, g, d.name, cx, cy - 5, side * 0.46, { size: 10, fill: ink, lines: 1 });
      centred(c, g, c.fmt(d.value), cx, cy + 8, side * 0.4, { size: 10, weight: 700, fill: ink, lines: 1 });
    }
  });
}

export const triangles: ChartDefinition<TrianglesSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
