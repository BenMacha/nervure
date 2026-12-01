import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ContourSpec } from '../../specs/distribution.ts';
import { appear, grow, percent, series, tips } from '../shared.ts';
import { deviation, isolines } from './math.ts';
import { plot, xDomain, yDomain } from './plot.ts';

/** Density of the points (Gaussian kernel) on a grid of the drawing; in pixels, so both axes weigh the same. */
function grid(points: [number, number][], L: number, T: number, w: number, h: number, step: number) {
  const nx = Math.max(2, Math.round(w / step));
  const ny = Math.max(2, Math.round(h / step));
  const n = points.length;
  const shrink = Math.max(1, n) ** (-1 / 6);
  const hx = Math.max(4, deviation(points.map((p) => p[0])) * shrink);
  const hy = Math.max(4, deviation(points.map((p) => p[1])) * shrink);
  const g = Array.from({ length: ny + 1 }, (_, j) =>
    Array.from({ length: nx + 1 }, (_, i) => {
      const x = L + (i * w) / nx;
      const y = T + (j * h) / ny;
      return points.reduce((t, p) => t + Math.exp(-0.5 * (((x - p[0]) / hx) ** 2 + ((y - p[1]) / hy) ** 2)), 0);
    }),
  );
  return { g, sx: w / nx, sy: h / ny };
}

function draw(c: Ctx, s: ContourSpec): void {
  const data = s.data.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (!data.length) return;
  const color = c.color('contour', s.color, 0);
  const X = xDomain(
    c,
    data.map((p) => p.x),
  );
  const Y = yDomain(
    c,
    data.map((p) => p.y),
  );
  const p = plot(c, X, Y, { xLabel: s.xLabel, yLabel: s.yLabel });
  const g = series(c);
  const px = data.map((d): [number, number] => [p.x(d.x), p.y(d.y)]);
  if (s.points !== false) {
    const dots = svgEl('g', { fill: c.theme.muted, 'fill-opacity': 0.45, 'pointer-events': 'none' }, g);
    px.forEach(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 1.6 }, dots));
    appear(c, dots, 0, 500);
  }
  const { g: field, sx, sy } = grid(px, p.L, p.T, p.R - p.L, p.B - p.T, Math.max(5, Math.min(10, (p.R - p.L) / 40)));
  const most = Math.max(...field.flat());
  if (!(most > 0)) return;
  const peak = field.flatMap((r, j) => r.map((v, i) => ({ v, i, j }))).reduce((a, b) => (b.v > a.v ? b : a));
  const count = Math.max(1, Math.min(12, Math.round(s.levels ?? 6)));
  for (let k = 1; k <= count; k++) {
    const level = (most * k) / (count + 1);
    const d = isolines(field, level)
      .map(
        ([x1, y1, x2, y2]) =>
          `M${(p.L + x1 * sx).toFixed(1)} ${(p.T + y1 * sy).toFixed(1)}L${(p.L + x2 * sx).toFixed(1)} ${(p.T + y2 * sy).toFixed(1)}`,
      )
      .join('');
    if (!d) continue;
    const share = k / (count + 1);
    const e = svgEl(
      'path',
      {
        d,
        fill: 'none',
        stroke: color,
        'stroke-width': 1 + share,
        'stroke-opacity': 0.35 + 0.65 * share,
        'stroke-linecap': 'round',
        'data-series': `Level ${k}`,
      },
      g,
    );
    grow(c, e, p.L + peak.i * sx, p.T + peak.j * sy, '', 200 + (count - k) * 90, 600);
    tips(c, e, `Level ${k} of ${count}`, [
      { color, name: 'density', value: `${percent(c, k, count + 1)} of the peak` },
    ]);
  }
}

export const contour: ChartDefinition<ContourSpec> = {
  draw,
  describe: (s) => `${s.data.length} points, density lines`,
  table: (s) => [['X', 'Y'], ...s.data.map((p) => [p.x, p.y])],
};
