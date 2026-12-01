import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { squarify } from '../../core/layout.ts';
import { series, positive, item, caption } from '../shared.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TreemapSpec } from '../../types.ts';

function draw(c: Ctx, s: TreemapSpec): void {
  const data = positive(c, s.data);
  const g = series(c);
  squarify(
    data.map((d) => d.value),
    { x: 0, y: 0, w: c.w, h: c.h },
  ).forEach((b, i) => {
    const d = data[i];
    const w = Math.max(0, b.w - 2);
    const h = Math.max(0, b.h - 2);
    const p = svgEl(
      'rect',
      { x: b.x + 1, y: b.y + 1, width: w, height: h, rx: 4, fill: d.color, 'data-series': d.name },
      g,
    );
    if (c.anim) {
      p.style.transformOrigin = `${b.x + b.w / 2}px ${b.y + b.h / 2}px`;
      c.animate(
        p,
        [
          { opacity: 0, transform: 'scale(.8)' },
          { opacity: 1, transform: 'none' },
        ],
        450,
        Math.min(500, i * 18),
      );
    }
    item(c, p, d, s.onItemClick);
    const label = svgEl('g', { 'pointer-events': 'none' }, g);
    caption(c, label, d, b.x + b.w / 2, b.y + b.h / 2, w - 10, h - 4);
  });
}

export const treemap: ChartDefinition<TreemapSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
