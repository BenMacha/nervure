import { gradient, isNum, text, type Ctx } from '../../../core/context.ts';
import { svgEl, textWidth } from '../../../core/dom.ts';
import { barPath } from '../../../core/path.ts';
import type { Plan } from './plan.ts';

/** Bars: grouped, stacked, horizontal or not, with their labels. */
export function drawBars(c: Ctx, plan: Plan, marks: SVGGElement): void {
  const { s, H, F, bars, sum, domains, upright, value, zero, drawable, tick, slotOf, piles, thick, barStart } = plan;
  const corner = Math.max(0, isNum(s.radius) ? s.radius : 4);
  bars.forEach((b, k) => {
    const ax = b.axis ?? 0;
    const base = value[ax](zero(domains[ax]));
    b.data.forEach((v, i) => {
      if (!drawable(v, ax)) return;
      let a = base;
      let z = value[ax](v);
      if (s.stacked) {
        if (v === 0) return;
        const before = sum(i, v > 0 ? 1 : -1, k, slotOf[k]);
        a = value[ax](before);
        z = value[ax](before + v);
      }
      const color = b.colors?.[i] ?? b.color;
      const fill = b.gradient ? gradient(c, color, 1, H ? 0.55 : 0.4, H) : color;
      const start = barStart(i, k);
      const gap = s.stacked && piles.length < 2 ? 0 : Math.min(1, thick / 8);
      // rounded: the end of its pile, the last bar of the same stack and sign
      const last =
        !s.stacked ||
        bars.every((o, j) => {
          const w = o.data[i];
          return j <= k || slotOf[j] !== slotOf[k] || !isNum(w) || !w || Math.sign(w) !== Math.sign(v);
        });
      const len = Math.abs(z - a);
      const positive = v >= 0;
      const p = svgEl(
        'path',
        {
          d: H
            ? barPath(Math.min(a, z), start + gap, len, thick - 2 * gap, last ? corner : 0, positive ? 'right' : 'left')
            : barPath(
                start + gap,
                Math.min(a, z),
                thick - 2 * gap,
                len,
                last ? corner : 0,
                positive ? 'top' : 'bottom',
              ),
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
  // one total by stack, at the end of its bar (horizontal charts; the tooltip has them all)
  if (s.totals && H && (piles.length < 2 || thick >= 9))
    s.categories.forEach((_, i) =>
      piles.forEach((slot) => {
        const total = sum(i, 1, bars.length, slot);
        const at = slot === undefined ? plan.centre(i) : barStart(i, slotOf.indexOf(slot)) + thick / 2;
        text(c, value[0](total) + 6, at + 4, c.fmt(total), marks, { size: 11, weight: 600 });
      }),
    );
}
