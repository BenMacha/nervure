import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { labelStride, linear, niceStep } from '../../core/scale.ts';
import type { HeartZonesSpec } from '../../specs/health.ts';
import { grow, percent, series, tips, trace } from '../shared.ts';
import { ALERT, HIGH, LOW, OK, scrub } from './kit.ts';

const COLORS = ['#9aa5b1', LOW, OK, HIGH, ALERT];
const zonesOf = (s: HeartZonesSpec) =>
  (s.zones ?? []).filter((z) => isNum(z.from) && isNum(z.to) && z.to > z.from).sort((a, b) => a.from - b.from);
/** Minutes spent in each zone; the last zone keeps the beats above it. */
export function timeInZones(s: HeartZonesSpec): number[] {
  const zones = zonesOf(s);
  const every = s.every && s.every > 0 ? s.every : 1;
  const out = zones.map(() => 0);
  for (const v of s.data ?? []) {
    if (!isNum(v)) continue;
    const k = zones.findIndex((z, i) => v >= z.from && (v < z.to || i === zones.length - 1));
    if (k >= 0) out[k] += every;
  }
  return out;
}
const time = (m: number) =>
  m >= 60 ? `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}` : `${Math.round(m)} min`;

function draw(c: Ctx, s: HeartZonesSpec): void {
  const zones = zonesOf(s);
  if (!zones.length) return;
  const F = c.theme.font;
  const data = s.data ?? [];
  const every = s.every && s.every > 0 ? s.every : 1;
  const spent = timeInZones(s);
  const total = spent.reduce((a, b) => a + b, 0);
  const seen = data.filter(isNum);
  const lo = Math.min(zones[0].from, ...seen);
  const hi = Math.max(zones.at(-1)!.to, ...seen);
  const L = 10 + textWidth(String(Math.round(hi)), 12, F);
  const panel = Math.max(70, Math.min(170, c.w * 0.34));
  const R = Math.max(L + 10, c.w - panel - 8);
  const T = 8;
  const B = Math.max(T + 10, c.h - 24);
  const y = linear({ min: lo, max: hi, ticks: [] }, B, T);
  const x = (i: number) => L + (i / Math.max(1, data.length - 1)) * (R - L);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  const most = Math.max(1, ...spent);
  const bx = R + 12;
  const room = Math.max(0, c.w - bx - 4 - textWidth('00 min', 11, F) - 6);
  zones.forEach((z, k) => {
    const color = z.color ?? COLORS[k % COLORS.length];
    const top = y(k === zones.length - 1 ? hi : z.to);
    const bottom = y(k === 0 ? lo : z.from);
    svgEl('rect', { x: L, y: top, width: c.w - L, height: bottom - top, fill: color, 'fill-opacity': 0.13 }, back);
    svgEl('rect', { x: L, y: top + 1, width: 3, height: Math.max(0, bottom - top - 2), fill: color }, back);
    text(c, L - 6, y(z.from) + 4, String(z.from), back, { anchor: 'end', size: 11 });
    if (bottom - top >= 13) text(c, L + 8, top + 11, z.name, back, { size: 10, weight: 600, fill: c.theme.label });
    const h = Math.max(2, Math.min(18, (bottom - top) * 0.6));
    const w = (spent[k] / most) * room;
    const mid = (top + bottom) / 2;
    const e = svgEl(
      'rect',
      {
        x: bx,
        y: mid - h / 2,
        width: Math.max(spent[k] ? 2 : 0, w),
        height: h,
        rx: Math.min(4, h / 2),
        fill: color,
        'data-series': z.name,
      },
      g,
    );
    grow(c, e, bx, mid, 'X', 500 + k * 80);
    if (bottom - top >= 11)
      text(c, bx + w + 5, mid + 4, time(spent[k]), g, { size: 11, weight: 700, fill: c.theme.strong });
    tips(c, e, z.name, [
      { color, name: `${z.from}–${z.to} bpm`, value: time(spent[k]) },
      { name: percent(c, spent[k], total) },
    ]);
  });
  // Minutes under the trace.
  const span = Math.max(1, (data.length - 1) * every);
  const step = niceStep(span, Math.max(2, Math.floor((R - L) / 60)));
  const skip = labelStride(Math.floor(span / step) + 1, R - L, 44);
  for (let m = 0, i = 0; m <= span + 1e-9; m += step, i++) {
    const px = L + (m / span) * (R - L);
    svgEl('line', { x1: px, x2: px, y1: T, y2: B, stroke: c.theme.grid, 'stroke-opacity': 0.6 }, back);
    if (i % skip === 0)
      text(c, px, B + 17, `${c.fmt(m)}${i ? '' : ' min'}`, back, { anchor: i ? 'middle' : 'start', size: 11 });
  }
  const pts = data.map((v, i): [number, number] | null => (isNum(v) ? [x(i), y(v)] : null));
  const line = svgEl(
    'path',
    {
      d: linePath(pts),
      fill: 'none',
      stroke: c.theme.strong,
      'stroke-width': 1.6,
      'stroke-linejoin': 'round',
      'data-series': 'Heart rate',
    },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 0, 1200);
  const kept = pts.map((q, i) => (q ? i : -1)).filter((i) => i >= 0);
  scrub(
    c,
    { L, R, T, B, x, y, yd: { min: lo, max: hi, ticks: [] }, back },
    kept.map((i) => pts[i]![0]),
    kept.map((i) => pts[i]![1]),
    (n) => {
      const v = data[kept[n]]!;
      const k = zones.findIndex((z, i) => v >= z.from && (v < z.to || i === zones.length - 1));
      return {
        title: `${c.fmt(kept[n] * every)} min`,
        rows: [
          {
            color: k >= 0 ? (zones[k].color ?? COLORS[k % 5]) : undefined,
            name: k >= 0 ? zones[k].name : '',
            value: `${v} bpm`,
          },
        ],
      };
    },
  );
}

export const hrzones: ChartDefinition<HeartZonesSpec> = {
  draw,
  describe: (s) => {
    const spent = timeInZones(s);
    return zonesOf(s)
      .map((z, i) => `${z.name} ${time(spent[i])}`)
      .join(', ');
  },
  table: (s) => {
    const spent = timeInZones(s);
    return [['Zone', 'From', 'To', 'Minutes'], ...zonesOf(s).map((z, i): Cell[] => [z.name, z.from, z.to, spent[i]])];
  },
};
