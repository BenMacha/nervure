import { legend, SIZE, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { barPath } from '../../core/path.ts';
import { labelStride, linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { DivergingSpec } from '../../specs/comparison.ts';
import { grow, row, series, ticksAcross, tips } from '../shared.ts';

function draw(c: Ctx, s: DivergingSpec): void {
  const F = c.theme.font;
  const mid = s.centre ?? 0;
  const data = s.data.filter((d) => Number.isFinite(d.value));
  if (s.sort) data.sort((a, b) => b.value - a.value);
  const sides = [s.below ?? 'Below', s.above ?? 'Above'];
  const colors = sides.map((n, i) => c.color(n, s.colors?.[i], i === 0 ? 1 : 0));
  const bottom =
    s.below || s.above
      ? legend(
          c,
          sides.map((name, i) => ({ name, color: colors[i] })),
        )
      : 0;
  // the same reach on both sides, so that names have room on the empty side
  const reach = Math.max(0, ...data.map((d) => Math.abs(d.value - mid)));
  const domain = niceDomain([mid - reach, mid + reach], { count: ticksAcross(c) });
  const pad = 8 + Math.max(0, ...data.map((d) => textWidth(c.fmt(d.value), 11, F)));
  const L = Math.min(c.w * 0.2, pad);
  const R = c.w - L;
  const T = 4;
  const B = Math.max(T + 10, c.h - bottom - 24);
  const x = linear(domain, L, R);
  const x0 = x(mid);
  const step = (B - T) / Math.max(1, data.length);
  const h = Math.max(1, Math.min(26, step * 0.68));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const every = labelStride(domain.ticks.length, R - L, 14 + textWidth(c.fmt(domain.max), SIZE, F));
  domain.ticks.forEach((t, i) => {
    svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back);
    if (i % every === 0) text(c, x(t), B + 18, c.fmt(t), back, { anchor: 'middle' });
  });
  const g = series(c);
  const skip = labelStride(data.length, B - T, 13);
  data.forEach((d, i) => {
    const y = T + (i + 0.5) * step;
    const up = d.value >= mid;
    const color = d.color ?? colors[up ? 1 : 0];
    const x1 = x(d.value);
    const e = svgEl(
      'path',
      {
        d: barPath(Math.min(x0, x1), y - h / 2, Math.abs(x1 - x0), h, 3, up ? 'right' : 'left'),
        fill: color,
        'data-series': d.name,
      },
      g,
    );
    grow(c, e, x0, y, 'X', i * 50, 600);
    tips(c, e, d.name, [row(c, color, sides[up ? 1 : 0], d.value)]);
    if (i % skip) return;
    const v = text(c, x1 + (up ? 5 : -5), y + 4, c.fmt(d.value), g, { anchor: up ? 'start' : 'end', size: 11 });
    v.setAttribute('pointer-events', 'none');
    // the name sits on the other side of the middle, where the row is empty
    const room = (up ? x0 - L : R - x0) - 8;
    const name = text(c, x0 + (up ? -6 : 6), y + 4, fit(d.name, room, 11, F), g, {
      anchor: up ? 'end' : 'start',
      size: 11,
      fill: c.theme.strong,
    });
    name.setAttribute('pointer-events', 'none');
  });
  svgEl('line', { x1: x0, x2: x0, y1: T, y2: B, stroke: c.theme.muted, 'stroke-width': 1.5 }, g);
}

export const diverging: ChartDefinition<DivergingSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
