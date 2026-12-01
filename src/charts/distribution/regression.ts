import { legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { areaPath, linePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { range } from '../../core/stats.ts';
import type { RegressionSpec } from '../../specs/distribution.ts';
import { appear, grow, row, series, tips, trace } from '../shared.ts';
import { fitLine, type Fit } from './math.ts';
import { plot, xDomain, yDomain } from './plot.ts';

const points = (s: RegressionSpec) => s.data.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
const fitOf = (s: RegressionSpec) =>
  fitLine(points(s), s.degree === 2 ? 2 : 1, s.band === false ? 0.95 : (s.band ?? 0.95));
const r2 = (f: Fit) => (Math.round(f.r2 * 100) / 100).toFixed(2);
/** y = a + bx (+ cx²), with the figures rounded for reading. */
function equation(f: Fit): string {
  const n = (v: number) => String(Number(v.toPrecision(3)));
  return `y = ${n(f.coef[0])}${f.coef
    .slice(1)
    .map((v, i) => ` ${v < 0 ? '−' : '+'} ${n(Math.abs(v))}x${i ? '²' : ''}`)
    .join('')}`;
}

function draw(c: Ctx, s: RegressionSpec): void {
  const data = points(s);
  if (!data.length) return;
  const color = c.color('regression', s.color, 0);
  const fit = fitOf(s);
  const ink = c.theme.strong;
  const bottom = legend(c, [
    { name: 'Values', color },
    ...(fit ? [{ name: s.degree === 2 ? 'Curve' : 'Line', value: `R² ${r2(fit)}`, color: ink }] : []),
  ]);
  const lo = Math.min(...data.map((p) => p.x));
  const hi = Math.max(...data.map((p) => p.x));
  const at = range(lo, hi, hi > lo ? 60 : 1);
  const band = fit && s.band !== false ? at.map((x) => fit.margin(x)) : [];
  const X = xDomain(
    c,
    data.map((p) => p.x),
  );
  const Y = yDomain(c, [
    ...data.map((p) => p.y),
    ...(fit ? at.flatMap((x, i) => [fit.predict(x) - (band[i] ?? 0), fit.predict(x) + (band[i] ?? 0)]) : []),
  ]);
  const p = plot(c, X, Y, { xLabel: s.xLabel, yLabel: s.yLabel, bottom, inset: 8 });
  const g = series(c);
  if (fit && band.length && at.length > 1) {
    const e = svgEl(
      'path',
      {
        d: areaPath(
          at.map((x, i): [number, number] => [p.x(x), p.y(fit.predict(x) + band[i])]),
          at.map((x, i): [number, number] => [p.x(x), p.y(fit.predict(x) - band[i])]),
        ),
        fill: ink,
        'fill-opacity': 0.1,
        'pointer-events': 'none',
      },
      g,
    );
    appear(c, e, 700, 500);
  }
  const r = Math.max(2, Math.min(5, (p.R - p.L) / Math.max(1, data.length) / 1.5));
  data.forEach((d, i) => {
    const dot = svgEl(
      'circle',
      { cx: p.x(d.x), cy: p.y(d.y), r, fill: color, 'fill-opacity': 0.7, stroke: c.theme.surface, 'stroke-width': 1 },
      g,
    );
    grow(c, dot, p.x(d.x), p.y(d.y), '', Math.min(600, i * 10), 300);
    tips(c, dot, d.label ?? c.fmt(d.x), [
      row(c, color, 'x', d.x),
      row(c, undefined, 'y', d.y),
      ...(fit ? [row(c, ink, 'fitted', fit.predict(d.x))] : []),
    ]);
  });
  if (!fit || at.length < 2) return;
  const path = linePath(at.map((x): [number, number] => [p.x(x), p.y(fit.predict(x))]));
  const line = svgEl('path', { d: path, fill: 'none', stroke: ink, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
  trace(c, line, 500);
  const zone = svgEl('path', { d: path, fill: 'none', stroke: 'transparent', 'stroke-width': 14 }, g);
  tips(c, zone, equation(fit), [{ color: ink, name: 'R²', value: r2(fit) }]);
}

export const regression: ChartDefinition<RegressionSpec> = {
  draw,
  describe: (s) => {
    const f = fitOf(s);
    return `${points(s).length} points${f ? `, ${equation(f)}, R² ${r2(f)}` : ''}`;
  },
  table: (s) => {
    const f = fitOf(s);
    return [
      ['Label', 'X', 'Y', 'Fitted'],
      ...s.data.map((p) => [p.label ?? '', p.x, p.y, f && Number.isFinite(p.x) ? f.predict(p.x) : null]),
    ];
  },
};
