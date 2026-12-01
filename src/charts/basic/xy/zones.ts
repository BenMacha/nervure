import { isNum, text, type Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { toTime } from '../../../core/time.ts';
import type { Plan } from './plan.ts';

/** Shaded zones behind the series: a stretch of categories (`from`, `to`) or a range of values (`min`, `max`). */
export function drawZones(c: Ctx, plan: Plan): void {
  const { s, H, L, R, T, B, band, centre, value, n } = plan;
  const zones = s.zones ?? [];
  if (!zones.length) return;
  const g = svgEl('g', { 'data-part': 'zones' }, c.svg);
  // a category left out by thinning or zoom: the nearest one drawn
  const at = (name: string | number | Date): number => {
    const i = s.categories.indexOf(String(name));
    if (i >= 0) return i;
    const j = plan.whole.categories.indexOf(name);
    if (j < 0) return -1;
    for (let k = 0; k < n; k++) if (plan.source(k) + (plan.range?.[0] ?? 0) >= j) return k;
    return n - 1;
  };
  zones.forEach((z) => {
    const color = z.color ?? c.theme.strong;
    let box: { x: number; y: number; w: number; h: number } | null = null;
    if (z.from !== undefined && plan.times) {
      const a = toTime(z.from);
      const b = z.to === undefined ? a : toTime(z.to);
      if (a === null || b === null) return;
      const p0 = Math.max(L, plan.timeX(Math.min(a, b)) - band / 2);
      const p1 = Math.min(R, plan.timeX(Math.max(a, b)) + band / 2);
      if (p1 > p0) box = { x: p0, y: T, w: p1 - p0, h: B - T };
    } else if (z.from !== undefined) {
      const a = at(z.from);
      const b = z.to === undefined ? a : at(z.to);
      if (a < 0 || b < 0) return;
      const p0 = centre(Math.min(a, b)) - band / 2;
      const p1 = centre(Math.max(a, b)) + band / 2;
      box = H ? { x: L, y: Math.min(p0, p1), w: R - L, h: Math.abs(p1 - p0) } : { x: p0, y: T, w: p1 - p0, h: B - T };
    } else if (isNum(z.min) || isNum(z.max)) {
      const scale = value[z.axis ?? 0];
      if (!scale) return;
      const v0 = scale(isNum(z.min) ? z.min : plan.domains[z.axis ?? 0].min);
      const v1 = scale(isNum(z.max) ? z.max : plan.domains[z.axis ?? 0].max);
      box = H
        ? { x: Math.min(v0, v1), y: T, w: Math.abs(v1 - v0), h: B - T }
        : { x: L, y: Math.min(v0, v1), w: R - L, h: Math.abs(v1 - v0) };
    }
    if (!box) return;
    svgEl(
      'rect',
      {
        x: box.x,
        y: box.y,
        width: Math.max(0, box.w),
        height: Math.max(0, box.h),
        fill: color,
        'fill-opacity': z.opacity ?? 0.08,
      },
      g,
    );
    if (z.label) text(c, box.x + 6, box.y + 14, z.label, g, { size: 11, fill: c.theme.muted });
  });
}
