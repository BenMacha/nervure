import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { GlucoseSpec } from '../../specs/health.ts';
import { appear, grow, percent, series, tips, trace } from '../shared.ts';
import { ALERT, band, clockTicks, hhmm, HIGH, minutes, OK, plot, rule, scrub } from './kit.ts';

const points = (s: GlucoseSpec) =>
  (s.data ?? [])
    .map((d) => ({ t: minutes(d.time), v: d.value }))
    .filter((d): d is { t: number; v: number } => d.t !== null && isNum(d.v))
    .sort((a, b) => a.t - b.t);
const limits = (s: GlucoseSpec) => [s.low ?? 70, s.high ?? 180] as const;
/** Readings below, inside and above the target range. */
export function inRange(s: GlucoseSpec): [number, number, number] {
  const [lo, hi] = limits(s);
  const out: [number, number, number] = [0, 0, 0];
  for (const d of points(s)) out[d.v < lo ? 0 : d.v > hi ? 2 : 1]++;
  return out;
}
const COLORS = [ALERT, OK, HIGH];
const WORDS = ['Below range', 'In range', 'Above range'];

/** Fork and knife, 14 pixels high, centred on x. */
function meal(parent: Element, x: number, y: number, color: string): void {
  const line = { fill: 'none', stroke: color, 'stroke-width': 1.4, 'stroke-linecap': 'round' } as const;
  svgEl(
    'path',
    {
      ...line,
      d: `M${x - 4} ${y - 7}V${y - 2}M${x - 6} ${y - 7}V${y - 3}Q${x - 4} ${y} ${x - 2} ${y - 3}V${y - 7}M${x - 4} ${y - 1}V${y + 7}`,
    },
    parent,
  );
  svgEl('path', { d: `M${x + 4} ${y + 7}V${y - 7}Q${x + 7} ${y - 4} ${x + 6} ${y + 1}H${x + 4}`, ...line }, parent);
}

function draw(c: Ctx, s: GlucoseSpec): void {
  const pts = points(s);
  if (!pts.length) return;
  const [lo, hi] = limits(s);
  const unit = s.unit ?? 'mg/dL';
  const side = c.w >= 420;
  const meals = (s.meals ?? []).map((m) => ({ ...m, t: minutes(m.time) })).filter((m) => m.t !== null);
  const t0 = pts[0].t;
  const t1 = Math.max(t0 + 60, pts.at(-1)!.t);
  const right = side ? 96 : 12;
  const ticks = clockTicks(t0, t1, c.w - right - 40);
  const yd = niceDomain([...pts.map((d) => d.v), lo, hi + 20], { count: Math.max(2, Math.floor(c.h / 60)) });
  const p = plot(c, { min: t0, max: t1, ticks }, yd, { x: hhmm, yTitle: unit, right, top: meals.length ? 22 : 8 });
  band(c, p, lo, hi, OK, 'Target', 0.14);
  rule(c, p, lo, ALERT);
  rule(c, p, hi, HIGH);
  const g = series(c);
  const xs = pts.map((d) => p.x(d.t));
  const ys = pts.map((d) => p.y(Math.max(yd.min, Math.min(yd.max, d.v))));
  const zone = (v: number) => (v < lo ? 0 : v > hi ? 2 : 1);
  // One stretch of line for each run in the same zone; runs share their ends.
  let from = 0;
  for (let i = 1; i <= pts.length; i++) {
    if (i < pts.length && zone(pts[i].v) === zone(pts[from].v)) continue;
    const to = Math.min(i, pts.length - 1);
    const run = xs.slice(from, to + 1).map((x, k): [number, number] => [x, ys[from + k]]);
    const e = svgEl(
      'path',
      {
        d: linePath(run.length > 1 ? run : [run[0], [run[0][0] + 0.5, run[0][1]]]),
        fill: 'none',
        stroke: COLORS[zone(pts[from].v)],
        'stroke-width': 2.4,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'data-series': WORDS[zone(pts[from].v)],
      },
      g,
    );
    trace(
      c,
      e,
      ((xs[from] - p.L) / (p.R - p.L || 1)) * 1000,
      Math.max(80, ((xs[to] - xs[from]) / (p.R - p.L || 1)) * 1000),
    );
    from = i;
  }
  meals.forEach((m, i) => {
    const x = p.x(Math.max(t0, Math.min(t1, m.t!)));
    const e = svgEl('g', { 'data-part': 'meal' }, g);
    svgEl('line', { x1: x, x2: x, y1: p.T, y2: p.B, stroke: c.theme.muted, 'stroke-dasharray': '2 3' }, e);
    svgEl('rect', { x: x - 9, y: p.T - 30, width: 18, height: 20, fill: 'transparent' }, e);
    meal(e, x, p.T - 20, c.theme.label);
    appear(c, e, 300 + i * 120);
    tips(c, e, m.name, [{ name: hhmm(m.t!) }]);
  });
  scrub(c, p, xs, ys, (i) => ({
    title: hhmm(pts[i].t),
    rows: [{ color: COLORS[zone(pts[i].v)], name: WORDS[zone(pts[i].v)], value: `${c.fmt(pts[i].v)} ${unit}` }],
  }));
  if (!side) return;
  // Time in range: a stacked bar beside the plot.
  const shares = inRange(s);
  const all = pts.length;
  const bx = p.R + 18;
  let y = p.T;
  [2, 1, 0].forEach((k, n) => {
    const h = ((p.B - p.T) * shares[k]) / all;
    if (h <= 0) return;
    const e = svgEl('rect', { x: bx, y, width: 14, height: Math.max(1, h - 1), rx: 3, fill: COLORS[k] }, g);
    grow(c, e, bx, p.B, 'Y', 400 + n * 100);
    tips(c, e, WORDS[k], [{ color: COLORS[k], name: '', value: percent(c, shares[k], all) }]);
    if (h >= 16) {
      text(c, bx + 20, y + h / 2 + 4, percent(c, shares[k], all), g, { size: 11, weight: 700, fill: c.theme.strong });
    }
    y += h;
  });
  text(c, bx - 2, p.T - 8, 'In range', g, { size: 10, fill: c.theme.muted });
}

export const glucose: ChartDefinition<GlucoseSpec> = {
  draw,
  describe: (s) => {
    const pts = points(s);
    const [, inside] = inRange(s);
    if (!pts.length) return 'No reading';
    return `${pts.length} readings from ${Math.min(...pts.map((d) => d.v))} to ${Math.max(...pts.map((d) => d.v))} ${s.unit ?? 'mg/dL'}, ${Math.round((inside / pts.length) * 100)} % in range`;
  },
  table: (s) => [
    ['Time', 'Value', 'Zone'],
    ...points(s).map((d): Cell[] => {
      const [lo, hi] = limits(s);
      return [hhmm(d.t), d.v, WORDS[d.v < lo ? 0 : d.v > hi ? 2 : 1]];
    }),
  ],
};
