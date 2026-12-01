import { clickable, isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { niceStep } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { FloorPlanSpec } from '../../specs/domain.ts';
import { series, appear, tips } from '../shared.ts';

function draw(c: Ctx, s: FloorPlanSpec): void {
  if (!s.rooms.length) return;
  const x0 = Math.min(...s.rooms.map((r) => r.x));
  const y0 = Math.min(...s.rooms.map((r) => r.y));
  const W = Math.max(...s.rooms.map((r) => r.x + r.width)) - x0;
  const H = Math.max(...s.rooms.map((r) => r.y + r.depth)) - y0;
  const k = Math.max(0.1, Math.min((c.w - 24) / (W || 1), (c.h - 34) / (H || 1)));
  const left = (c.w - W * k) / 2;
  const top = (c.h - 14 - H * k) / 2;
  const g = series(c);
  const wall = Math.max(1.5, k * 0.11);
  const values = s.rooms.map((r) => r.value).filter(isNum);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  s.rooms.forEach((r, i) => {
    const color = c.color(r.name, r.color, values.length ? 2 : i);
    const x = left + (r.x - x0) * k;
    const y = top + (r.y - y0) * k;
    const w = Math.max(0.5, r.width * k);
    const h = Math.max(0.5, r.depth * k);
    const opacity = isNum(r.value) ? 0.14 + 0.46 * (hi > lo ? (r.value - lo) / (hi - lo) : 1) : 0.25;
    const e = svgEl('g', { 'data-series': r.name }, g);
    svgEl(
      'rect',
      { x, y, width: w, height: h, fill: color, 'fill-opacity': opacity, stroke: c.theme.strong, 'stroke-width': wall },
      e,
    );
    const area = Math.round(r.width * r.depth * 10) / 10;
    const lines = [
      r.name,
      ...(s.area === false ? [] : [`${c.fmt(area)} m²`]),
      ...(isNum(r.value) ? [`${c.fmt(r.value)}${s.unit ?? ''}`] : []),
    ];
    const size = Math.max(7, Math.min(13, w / 8, h / (lines.length + 1.5)));
    if (w > 26 && h > 16)
      lines.forEach((l, j) => {
        text(
          c,
          x + w / 2,
          y + h / 2 + size * 0.36 + (j - (lines.length - 1) / 2) * size * 1.3,
          fit(l, w - 6, size, c.theme.font),
          e,
          { anchor: 'middle', size, weight: j ? undefined : 600, fill: c.theme.strong },
        ).setAttribute('pointer-events', 'none');
      });
    appear(c, e, i * 110, 450);
    tips(c, e, r.name, [
      { color, name: `${c.fmt(r.width)} × ${c.fmt(r.depth)} m`, value: `${c.fmt(area)} m²` },
      ...(isNum(r.value) ? [{ name: '', value: `${c.fmt(r.value)}${s.unit ?? ''}` }] : []),
    ]);
    if (s.onRoomClick)
      clickable(e, r.name, () => {
        s.onRoomClick?.(r.name);
      });
  });
  const metres = niceStep(W, 4);
  svgEl('path', { d: `M${left} ${top + H * k + 12}v6h${metres * k}v-6`, fill: 'none', stroke: c.theme.muted }, g);
  text(c, left + metres * k + 6, top + H * k + 19, `${c.fmt(metres)} m`, g, { size: 10, fill: c.theme.muted });
}

export const floorplan: ChartDefinition<FloorPlanSpec> = {
  draw,
  describe: (s) => s.rooms.map((r) => `${r.name} ${Math.round(r.width * r.depth * 10) / 10} m²`).join(', '),
  table: (s) => [
    ['Room', 'Width', 'Depth', 'Area', 'Value'],
    ...s.rooms.map((r) => [r.name, r.width, r.depth, Math.round(r.width * r.depth * 10) / 10, r.value ?? null]),
  ],
};
