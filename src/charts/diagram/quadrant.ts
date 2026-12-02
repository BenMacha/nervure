import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { QuadrantSpec } from '../../specs/diagram.ts';
import { series, grow, tips, row } from '../shared.ts';

function draw(c: Ctx, s: QuadrantSpec): void {
  const L = s.yLabel ? 22 : 2;
  const B = c.h - (s.xLabel ? 22 : 2);
  const T = 2;
  const R = c.w - 2;
  const X = niceDomain(
    s.data.map((d) => d.x),
    { min: s.xRange?.[0], max: s.xRange?.[1] },
  );
  const Y = niceDomain(
    s.data.map((d) => d.y),
    { min: s.yRange?.[0], max: s.yRange?.[1] },
  );
  const x = linear(X, L + 20, R - 20);
  const y = linear(Y, B - 20, T + 20);
  const mx = (L + R) / 2;
  const my = (T + B) / 2;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  (
    [
      [L, T, 'start'],
      [mx, T, 'end'],
      [mx, my, 'end'],
      [L, my, 'start'],
    ] as const
  ).forEach(([x0, y0, anchor], i) => {
    svgEl(
      'rect',
      {
        x: x0 + 1,
        y: y0 + 1,
        width: Math.max(0, mx - L - 2),
        height: Math.max(0, my - T - 2),
        rx: 4,
        fill: c.color(s.zones[i], undefined, i),
        'fill-opacity': 0.09,
      },
      back,
    );
    text(
      c,
      anchor === 'start' ? x0 + 10 : x0 + (mx - L) - 10,
      y0 + 19,
      fit(s.zones[i], Math.max(10, mx - L - 20), 12, c.theme.font),
      back,
      { anchor, weight: 600, fill: c.theme.muted },
    );
  });
  if (s.xLabel) text(c, mx, c.h - 5, s.xLabel, back, { anchor: 'middle', size: 11, fill: c.theme.muted });
  if (s.yLabel)
    text(c, 0, 0, s.yLabel, back, { anchor: 'middle', size: 11, fill: c.theme.muted }).setAttribute(
      'transform',
      `translate(12 ${my}) rotate(-90)`,
    );
  const g = series(c);
  s.data.forEach((d, i) => {
    const color = c.color(d.name, d.color, i);
    const e = svgEl(
      'circle',
      { cx: x(d.x), cy: y(d.y), r: 6, fill: color, stroke: c.theme.halo, 'stroke-width': 1.5, 'data-series': d.name },
      g,
    );
    grow(c, e, x(d.x), y(d.y), '', i * 70);
    tips(c, e, d.name, [row(c, color, s.xLabel ?? 'x', d.x), row(c, undefined, s.yLabel ?? 'y', d.y)]);
    text(c, x(d.x), y(d.y) - 10, fit(d.name, 120, 11, c.theme.font), g, { anchor: 'middle', size: 11 }).setAttribute(
      'pointer-events',
      'none',
    );
  });
}

export const quadrant: ChartDefinition<QuadrantSpec> = {
  draw,
  describe: (s) => s.data.map((d) => d.name).join(', '),
  table: (s) => [['Name', s.xLabel ?? 'X', s.yLabel ?? 'Y'], ...s.data.map((d) => [d.name, d.x, d.y])],
};
