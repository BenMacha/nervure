import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TriangleSpec } from '../../specs/diagram.ts';
import { series, grow, tips, row } from '../shared.ts';

function draw(c: Ctx, s: TriangleSpec): void {
  const n = s.data.length;
  if (!n) return;
  const labels = Math.min(
    c.w * 0.4,
    20 + Math.max(0, ...s.data.map((d) => textWidth(`${d.name} ${d.value ?? ''}`, 12, c.theme.font))),
  );
  const W = Math.max(10, Math.min(c.w - labels, c.h * 1.25));
  const x0 = Math.max(0, (c.w - labels - W) / 2);
  const H = c.h - 4;
  const step = H / n;
  const cx = x0 + W / 2;
  const half = (y: number) => ((s.inverted ? H - y : y) / H) * (W / 2);
  const g = series(c);
  s.data.forEach((d, i) => {
    const y0 = i * step + (i ? 1.5 : 0);
    const y1 = (i + 1) * step - 1.5;
    const color = c.color(d.name, d.color, i);
    const e = svgEl(
      'path',
      {
        d: `M${cx - half(y0)} ${y0}H${cx + half(y0)}L${cx + half(y1)} ${y1}H${cx - half(y1)}Z`,
        fill: color,
        'data-series': d.name,
      },
      g,
    );
    grow(c, e, cx, (y0 + y1) / 2, 'X', i * 120);
    tips(c, e, d.name, d.value !== undefined ? [row(c, color, '', d.value)] : []);
    const y = (y0 + y1) / 2;
    const edge = cx + half(y);
    svgEl('line', { x1: edge + 4, x2: x0 + W + 8, y1: y, y2: y, stroke: c.theme.grid }, g);
    text(
      c,
      x0 + W + 12,
      y + 4,
      fit(`${d.name}${d.value !== undefined ? `  ${c.fmt(d.value)}` : ''}`, labels - 12, 12, c.theme.font),
      g,
    );
  });
}

export const triangle: ChartDefinition<TriangleSpec> = {
  draw,
  describe: (s) => s.data.map((d) => d.name).join(', '),
  table: (s) => [['Level', 'Value'], ...s.data.map((d) => [d.name, d.value ?? null])],
};
