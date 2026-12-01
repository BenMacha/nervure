import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { RoseSpec } from '../../specs/circular.ts';
import { series, grow, tips, row } from '../shared.ts';

function draw(c: Ctx, s: RoseSpec): void {
  const data = s.data.map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  const n = data.length;
  if (!n) return;
  const most = Math.max(1, ...data.map((d) => d.value));
  const cx = c.w / 2;
  const cy = c.h / 2;
  const r = Math.max(20, Math.min(cx, cy) - 24);
  const hole = r * (s.inner ?? 0.12);
  const g = series(c);
  const step = (Math.PI * 2) / n;
  [0.5, 1].forEach((k) => {
    svgEl('circle', { cx, cy, r: hole + (r - hole) * Math.sqrt(k), fill: 'none', stroke: c.theme.grid }, g);
  });
  data.forEach((d, i) => {
    // The area follows the value, so the length follows its square root.
    const length = (r - hole) * Math.sqrt(Math.max(0, d.value) / most);
    const a = i * step;
    const e = svgEl(
      'path',
      { d: ringPath(cx, cy, hole, hole + length, a + 0.015, a + step - 0.015), fill: d.color, 'data-series': d.name },
      g,
    );
    grow(c, e, cx, cy, '', i * 50, 600);
    tips(c, e, d.name, [row(c, d.color, '', d.value)]);
    const [x, y] = polar(cx, cy, hole + length + 10, a + step / 2);
    const side = Math.sin(a + step / 2);
    text(c, x, y + 4, fit(d.name, Math.max(30, side > 0.2 ? c.w - x : side < -0.2 ? x : 90), 11, c.theme.font), g, {
      anchor: Math.abs(side) < 0.2 ? 'middle' : side > 0 ? 'start' : 'end',
      size: 11,
    });
  });
}

export const rose: ChartDefinition<RoseSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
