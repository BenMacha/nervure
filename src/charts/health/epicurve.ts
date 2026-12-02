import { isNum, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { curvePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { EpicurveSpec } from '../../specs/health.ts';
import { appear, grow, series, tips, trace } from '../shared.ts';
import { names, plot } from './kit.ts';

/** Average of the `window` days ending on each day; none before the window is full. */
export function moving(values: (number | null)[], window: number): (number | null)[] {
  const w = Math.max(1, Math.round(window));
  return values.map((_, i) => {
    if (i < w - 1) return null;
    const part = values.slice(i - w + 1, i + 1).filter(isNum);
    return part.length ? part.reduce((a, b) => a + b, 0) / part.length : null;
  });
}
const windowOf = (s: EpicurveSpec) => (isNum(s.window) && s.window >= 1 ? Math.round(s.window) : 7);

function draw(c: Ctx, s: EpicurveSpec): void {
  const list = s.data ?? [];
  const cases = list.map((d) => (isNum(d.cases) ? Math.max(0, d.cases) : null));
  if (!cases.some(isNum)) return;
  const F = c.theme.font;
  const w = windowOf(s);
  const avg = moving(cases, w);
  const barColor = c.color('Cases', s.color, 5);
  const lineColor = c.color('Average', undefined, 1);
  const lh = legend(c, [
    { name: 'New cases', color: barColor },
    { name: `${w}-day average`, color: lineColor },
  ]);
  const waves = (s.waves ?? [])
    .map((v) => ({ ...v, a: list.findIndex((d) => d.label === v.from), b: list.findIndex((d) => d.label === v.to) }))
    .filter((v) => v.a >= 0 && v.b >= v.a);
  const yd = niceDomain(cases.filter(isNum), { zero: true, count: Math.max(2, Math.floor(c.h / 60)) });
  const p = plot(c, names(list.length), yd, {
    x: (i) => list[i]?.label ?? '',
    bottom: lh,
    top: waves.length ? 22 : 8,
    xGrid: false,
  });
  const band = (p.R - p.L) / list.length;
  waves.forEach((v, i) => {
    const x0 = p.x(v.a) - band / 2;
    const x1 = p.x(v.b) + band / 2;
    svgEl(
      'rect',
      {
        x: x0,
        y: p.T - 16,
        width: x1 - x0,
        height: p.B - p.T + 16,
        fill: c.theme.grid,
        'fill-opacity': i % 2 ? 0.35 : 0.6,
      },
      p.back,
    );
    text(c, (x0 + x1) / 2, p.T - 4, fit(v.name, x1 - x0 - 4, 11, F), p.back, {
      anchor: 'middle',
      size: 11,
      weight: 600,
      fill: c.theme.label,
    });
  });
  const g = series(c);
  const bw = Math.max(0.6, band * 0.8);
  cases.forEach((v, i) => {
    if (!isNum(v) || v <= 0) return;
    const e = svgEl(
      'rect',
      {
        x: p.x(i) - bw / 2,
        y: p.y(v),
        width: bw,
        height: p.B - p.y(v),
        fill: barColor,
        'fill-opacity': 0.55,
        'data-series': 'New cases',
      },
      g,
    );
    grow(c, e, p.x(i), p.B, 'Y', Math.min(800, i * 8), 400);
    tips(c, e, list[i].label, [
      { color: barColor, name: 'New cases', value: c.fmt(v) },
      ...(isNum(avg[i]) ? [{ color: lineColor, name: `${w}-day average`, value: c.fmt(Math.round(avg[i])) }] : []),
    ]);
  });
  const pts = avg.map((v, i): [number, number] | null => (isNum(v) ? [p.x(i), p.y(v)] : null));
  const line = svgEl(
    'path',
    { d: curvePath(pts, 'smooth'), fill: 'none', stroke: lineColor, 'stroke-width': 2.4, 'data-series': 'Average' },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 400, 1200);
  // The peak of the average.
  const best = avg.reduce<number>((b, v, i) => (isNum(v) && (b < 0 || v > avg[b]!) ? i : b), -1);
  if (best >= 0) {
    const [x, y] = pts[best]!;
    const label = `Peak ${c.fmt(Math.round(avg[best]!))}`;
    const m = svgEl('g', { 'data-part': 'peak' }, g);
    svgEl('circle', { cx: x, cy: y, r: 4, fill: lineColor, stroke: c.theme.halo, 'stroke-width': 1.5 }, m);
    const t = text(c, x > p.R - 70 ? x - 8 : x + 8, Math.max(p.T + 10, y - 8), label, m, {
      anchor: x > p.R - 70 ? 'end' : 'start',
      size: 11,
      weight: 700,
      fill: c.theme.strong,
    });
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('stroke', c.theme.surface);
    t.setAttribute('stroke-width', '3');
    appear(c, m, 1400);
  }
}

export const epicurve: ChartDefinition<EpicurveSpec> = {
  draw,
  describe: (s) => {
    const cases = (s.data ?? []).map((d) => d.cases).filter(isNum);
    const avg = moving(cases, windowOf(s)).filter(isNum);
    return `${cases.length} days, ${cases.reduce((a, b) => a + b, 0)} cases, average peak ${Math.round(Math.max(0, ...avg))}`;
  },
  table: (s) => {
    const avg = moving(
      (s.data ?? []).map((d) => d.cases),
      windowOf(s),
    );
    return [
      ['Day', 'Cases', 'Average'],
      ...(s.data ?? []).map((d, i): Cell[] => [d.label, d.cases, isNum(avg[i]) ? Math.round(avg[i] * 10) / 10 : null]),
    ];
  },
};
