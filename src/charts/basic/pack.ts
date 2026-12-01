import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { packCircles } from '../../core/layout.ts';
import { series, positive, item, caption } from '../shared.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PackSpec } from '../../types.ts';

function draw(c: Ctx, s: PackSpec): void {
  const data = positive(c, s.data);
  if (!data.length) return;
  const g = series(c);
  const circles = packCircles(data.map((d) => Math.sqrt(d.value)));
  const x0 = Math.min(...circles.map((p) => p.x - p.r));
  const x1 = Math.max(...circles.map((p) => p.x + p.r));
  const y0 = Math.min(...circles.map((p) => p.y - p.r));
  const y1 = Math.max(...circles.map((p) => p.y + p.r));
  const k = Math.min((c.w - 8) / (x1 - x0), (c.h - 8) / (y1 - y0));
  circles.forEach((p, i) => {
    const d = data[i];
    const cx = c.w / 2 + (p.x - (x0 + x1) / 2) * k;
    const cy = c.h / 2 + (p.y - (y0 + y1) / 2) * k;
    const r = Math.max(1, p.r * k - 1.5);
    const e = svgEl('circle', { cx, cy, r, fill: d.color, 'data-series': d.name }, g);
    if (c.anim) {
      e.style.transformOrigin = `${cx}px ${cy}px`;
      c.animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 600, Math.min(500, i * 20));
    }
    item(c, e, d, s.onItemClick);
    const label = svgEl('g', { 'pointer-events': 'none' }, g);
    caption(c, label, d, cx, cy, r * 1.6, r * 1.2);
  });
}

export const pack: ChartDefinition<PackSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
