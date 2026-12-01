import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { ringPath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { RadialBarSpec } from '../../specs/circular.ts';
import { series, appear, tips } from '../shared.ts';

function draw(c: Ctx, s: RadialBarSpec): void {
  const n = s.data.length;
  if (!n) return;
  const cx = c.w / 2;
  const cy = c.h / 2;
  const r = Math.max(20, Math.min(cx, cy) - 6);
  const hole = r * 0.3;
  const step = (r - hole) / n;
  const turn = Math.PI * 1.5;
  const g = series(c);
  s.data.forEach((d, i) => {
    const color = c.color(d.name, d.color, i);
    const r1 = r - i * step;
    const r0 = r1 - step * 0.7;
    const share = Math.max(0, Math.min(1, d.value / (d.max ?? 100)));
    const value = `${c.fmt(d.value)}${s.unit ?? ''}`;
    svgEl('path', { d: ringPath(cx, cy, r0, r1, 0, turn), fill: c.theme.grid, 'fill-opacity': 0.5 }, g);
    const e = svgEl(
      'path',
      { d: ringPath(cx, cy, r0, r1, 0, Math.max(0.001, share * turn)), fill: color, 'data-series': d.name },
      g,
    );
    appear(c, e, i * 120, 600);
    if (c.anim) {
      e.style.transformOrigin = `${cx}px ${cy}px`;
      c.animate(e, [{ transform: 'rotate(-60deg)' }, { transform: 'none' }], 800, i * 120);
    }
    tips(c, e, d.name, [{ color, name: '', value }]);
    if (step > 10)
      text(c, cx - 8, cy - (r0 + r1) / 2 + 4, fit(`${d.name}  ${value}`, cx - 12, 11, c.theme.font), g, {
        anchor: 'end',
        size: Math.min(11, step * 0.6),
      });
  });
}

export const radialbar: ChartDefinition<RadialBarSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value', 'Max'], ...s.data.map((d) => [d.name, d.value, d.max ?? 100])],
};
