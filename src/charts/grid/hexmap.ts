import { clickable, inkOn, isNum, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { HexmapSpec } from '../../specs/grid.ts';
import { series, grow, tips, row, centred } from '../shared.ts';
import { hexPath } from '../distribution/hexbin.ts';

function draw(c: Ctx, s: HexmapSpec): void {
  if (!s.data.length) return;
  const x0 = Math.min(...s.data.map((d) => d.column));
  const y0 = Math.min(...s.data.map((d) => d.row));
  const cols = Math.max(...s.data.map((d) => d.column)) - x0 + 1;
  const rows = Math.max(...s.data.map((d) => d.row)) - y0 + 1;
  const r = Math.max(2, Math.min(c.w / ((cols + 0.5) * Math.sqrt(3)), c.h / (rows * 1.5 + 0.5)));
  const dx = r * Math.sqrt(3);
  const left = (c.w - (cols + (rows > 1 ? 0.5 : 0)) * dx) / 2 + dx / 2;
  const top = (c.h - (rows * 1.5 + 0.5) * r) / 2 + r;
  const values = s.data.map((d) => d.value).filter(isNum);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const g = series(c);
  s.data.forEach((d) => {
    const x = left + (d.column - x0 + ((d.row - y0) % 2 ? 0.5 : 0)) * dx;
    const y = top + (d.row - y0) * 1.5 * r;
    const color = c.color(d.color ? d.name : 'hexmap', d.color ?? s.color, 0);
    const f = isNum(d.value) ? (hi > lo ? (d.value - lo) / (hi - lo) : 1) : null;
    const e = svgEl(
      'path',
      {
        d: hexPath(x, y, Math.max(1, r - 1.2)),
        fill: f === null && !d.color ? c.theme.grid : color,
        'fill-opacity': f === null ? 1 : 0.15 + 0.85 * f,
        'data-series': d.name,
      },
      g,
    );
    grow(c, e, x, y, '', Math.min(800, (d.column + d.row) * 40), 400);
    tips(c, e, d.name, isNum(d.value) ? [row(c, color, '', d.value)] : []);
    if (s.onItemClick)
      clickable(e, d.name, () => {
        s.onItemClick?.(d.name);
      });
    if (r > 12) {
      const ink = (f ?? 0) > 0.6 ? inkOn(color) : c.theme.strong;
      centred(c, g, d.name, x, y - (isNum(d.value) && r > 22 ? 6 : 0), dx - 6, {
        size: Math.min(11, r * 0.42),
        fill: ink,
        lines: 1,
      });
      if (isNum(d.value) && r > 22)
        centred(c, g, c.fmt(d.value), x, y + 9, dx - 6, { size: 11, weight: 700, fill: ink, lines: 1 });
    }
  });
}

export const hexmap: ChartDefinition<HexmapSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value ?? ''}`.trim()).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value ?? null])],
};
