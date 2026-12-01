import { gradient, text, type Ctx } from '../../../core/context.ts';
import { svgEl, textWidth } from '../../../core/dom.ts';
import { barPath } from '../../../core/path.ts';
import type { Plan } from './plan.ts';

/** Bars: grouped, stacked, horizontal or not, with their labels. */
export function drawBars(c: Ctx, plan: Plan, marks: SVGGElement): void {
  const { s, H, F, bars, sum, domains, upright, value, band, centre, zero, drawable, tick } = plan;
  const inner = band * 0.72;
  const thick = Math.max(1, s.stacked ? inner : inner / Math.max(1, bars.length));
  bars.forEach((b, k) => {
    const ax = b.axis ?? 0;
    const base = value[ax](zero(domains[ax]));
    b.data.forEach((v, i) => {
      if (!drawable(v, ax)) return;
      let a = base;
      let z = value[ax](v);
      if (s.stacked) {
        if (v === 0) return;
        const before = sum(i, v > 0 ? 1 : -1, k);
        a = value[ax](before);
        z = value[ax](before + v);
      }
      const color = b.colors?.[i] ?? b.color;
      const fill = b.gradient ? gradient(c, color, 1, H ? 0.55 : 0.4, H) : color;
      const start = centre(i) - inner / 2 + (s.stacked ? 0 : k * thick);
      const gap = s.stacked ? 0 : Math.min(1, thick / 8);
      const last = !s.stacked || k === bars.length - 1 || bars.slice(k + 1).every((o) => !o.data[i]);
      const len = Math.abs(z - a);
      const positive = v >= 0;
      const p = svgEl(
        'path',
        {
          d: H
            ? barPath(Math.min(a, z), start + gap, len, thick - 2 * gap, last ? 4 : 0, positive ? 'right' : 'left')
            : barPath(start + gap, Math.min(a, z), thick - 2 * gap, len, last ? 4 : 0, positive ? 'top' : 'bottom'),
          fill,
          'data-series': b.name,
        },
        marks,
      );
      plan.shapes.set(`${k}:${i}`, p);
      if (c.anim) {
        p.style.transformOrigin = H ? `${base}px 0` : `0 ${base}px`;
        c.animate(
          p,
          [{ transform: H ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }],
          700,
          Math.min(500, i * 25) + k * 40,
        );
      }
      const inside = s.stacked === 'percent' ? tick(ax, v) : c.fmt(v);
      if (s.stacked && b.showLabel !== false && len > textWidth(inside, 11, F) + 8 && H)
        text(c, (a + z) / 2, start + thick / 2 + 4, inside, marks, { anchor: 'middle', size: 11, fill: '#ffffff' });
      if (!s.stacked && b.showLabel) {
        if (H)
          text(c, z + (positive ? 6 : -6), start + thick / 2 + 4, b.labels?.[i] ?? c.fmt(v, b.name), marks, {
            anchor: positive ? 'start' : 'end',
            size: 11,
          });
        else if (upright)
          text(c, 0, 0, b.labels?.[i] ?? c.fmt(v, b.name), marks, { size: 11 }).setAttribute(
            'transform',
            `translate(${start + thick / 2 + 4} ${Math.min(a, z) - 5}) rotate(-90)`,
          );
        else
          text(c, start + thick / 2, positive ? z - 6 : z + 14, b.labels?.[i] ?? c.fmt(v, b.name), marks, {
            anchor: 'middle',
            size: 11,
          });
      }
    });
  });
  if (s.totals && H)
    s.categories.forEach((_, i) =>
      text(c, value[0](sum(i, 1)) + 6, centre(i) + 4, c.fmt(sum(i, 1)), marks, { size: 11, weight: 600 }),
    );
}
