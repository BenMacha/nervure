import { text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { HexbinSpec } from '../../specs/distribution.ts';
import { grow, series, ticksAcross, tips } from '../shared.ts';

/** Hexagon with a point at the top. */
export const hexPath = (x: number, y: number, r: number): string =>
  `M${Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i;
    return `${(x + r * Math.sin(a)).toFixed(1)} ${(y - r * Math.cos(a)).toFixed(1)}`;
  }).join('L')}Z`;

/** Centre of the hexagon that holds a point. */
export function hexOf(x: number, y: number, r: number): [number, number] {
  const dx = r * Math.sqrt(3);
  const dy = r * 1.5;
  const near = (j: number): [number, number] => {
    const shift = j % 2 ? dx / 2 : 0;
    return [Math.round((x - shift) / dx) * dx + shift, j * dy];
  };
  const j = Math.floor(y / dy);
  const [a, b] = [near(j), near(j + 1)];
  return Math.hypot(a[0] - x, a[1] - y) < Math.hypot(b[0] - x, b[1] - y) ? a : b;
}

function draw(c: Ctx, s: HexbinSpec): void {
  const data = s.data.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const r = Math.max(4, s.radius ?? 14);
  const color = c.color('hexbin', s.color, 0);
  const F = c.theme.font;
  const X = niceDomain(
    data.map((p) => p.x),
    { count: ticksAcross(c) },
  );
  const Y = niceDomain(
    data.map((p) => p.y),
    { count: Math.max(2, Math.floor(c.h / 60)) },
  );
  const L = 14 + Math.max(0, ...Y.ticks.map((t) => textWidth(c.fmt(t), 12, F))) + (s.yLabel ? 16 : 0);
  const R = c.w - 14;
  const T = 12;
  const B = c.h - (s.xLabel ? 42 : 26);
  const x = linear(X, L + r, R - r);
  const y = linear(Y, B - r, T + r);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  Y.ticks.forEach((t) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    text(c, L - 8, y(t) + 4, c.fmt(t), back, { anchor: 'end' });
  });
  X.ticks.forEach((t) => {
    text(c, x(t), B + 18, c.fmt(t), back, { anchor: 'middle' });
  });
  if (s.xLabel) text(c, (L + R) / 2, c.h - 4, s.xLabel, back, { anchor: 'middle', size: 11, fill: c.theme.muted });
  if (s.yLabel)
    text(c, 0, 0, s.yLabel, back, { anchor: 'middle', size: 11, fill: c.theme.muted }).setAttribute(
      'transform',
      `translate(12 ${(T + B) / 2}) rotate(-90)`,
    );
  const bins = new Map<string, { at: [number, number]; count: number }>();
  data.forEach((p) => {
    const at = hexOf(x(p.x), y(p.y), r);
    const key = at.map((v) => v.toFixed(1)).join();
    const bin = bins.get(key) ?? { at, count: 0 };
    bin.count++;
    bins.set(key, bin);
  });
  const most = Math.max(1, ...[...bins.values()].map((b) => b.count));
  [...bins.values()].forEach((b, i) => {
    const e = svgEl(
      'path',
      { d: hexPath(b.at[0], b.at[1], r - 0.6), fill: color, 'fill-opacity': 0.12 + (0.88 * b.count) / most },
      g,
    );
    grow(c, e, b.at[0], b.at[1], '', Math.min(600, i * 8), 350);
    tips(c, e, c.fmt(b.count));
  });
}

export const hexbin: ChartDefinition<HexbinSpec> = {
  draw,
  describe: (s) => `${s.data.length} points`,
  table: (s) => [['X', 'Y'], ...s.data.map((p) => [p.x, p.y])],
};
