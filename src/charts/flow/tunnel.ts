import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TunnelSpec } from '../../specs/flow.ts';
import { series, shown, grow, tips, row, percent } from '../shared.ts';

function draw(c: Ctx, s: TunnelSpec): void {
  const data = s.data.filter((d) => d.value > 0).map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  if (!data.length) return;
  const most = Math.max(...data.map((d) => d.value));
  const side = Math.min(
    c.w * 0.36,
    16 + Math.max(0, ...data.map((d) => textWidth(`${d.name}  ${shown(c, d)}`, 12, c.theme.font))),
  );
  const W = c.w - side;
  const cx = W / 2;
  const g = series(c);
  const rx = W / 2 - 6;
  const ry = c.h / 2 - 6;
  const floor = c.h - 8;
  // Each ring stands further away: it is smaller, and its ground is a little higher.
  data.forEach((d, i) => {
    const k = Math.sqrt(d.value / most) * 0.96 ** i;
    const h = ry * k;
    const cy = floor - h - i * 3;
    const square = s.shape === 'square';
    const e = square
      ? svgEl(
          'rect',
          {
            x: cx - rx * k,
            y: cy - h,
            width: 2 * rx * k,
            height: 2 * h,
            rx: 10,
            fill: d.color,
            stroke: c.theme.halo,
            'stroke-width': 2,
            'data-series': d.name,
          },
          g,
        )
      : svgEl(
          'ellipse',
          { cx, cy, rx: rx * k, ry: h, fill: d.color, stroke: c.theme.halo, 'stroke-width': 2, 'data-series': d.name },
          g,
        );
    grow(c, e, cx, cy, '', i * 160, 600);
    tips(c, e, d.name, [row(c, d.color, '', d.value), { name: percent(c, d.value, data[0].value) }]);
    const y = 18 + i * Math.min(40, (c.h - 24) / data.length);
    svgEl(
      'path',
      {
        d: `M${cx + (square ? rx * k * 0.6 : 0)} ${cy - h + 1}L${W + 2} ${y - 4}`,
        stroke: c.theme.muted,
        'stroke-opacity': 0.6,
        fill: 'none',
        'pointer-events': 'none',
      },
      g,
    );
    svgEl('rect', { x: W + 4, y: y - 10, width: 10, height: 10, rx: 2, fill: d.color }, g);
    text(c, W + 18, y, fit(`${d.name}  ${shown(c, d)}`, side - 20, 12, c.theme.font), g);
  });
}

export const tunnel: ChartDefinition<TunnelSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
