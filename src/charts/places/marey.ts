import { clickable, isNum, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { linear } from '../../core/scale.ts';
import type { MareySpec } from '../../specs/places.ts';
import { appear, series, tips, trace } from '../shared.ts';
import { clock, hours } from './kit.ts';

/** Hours of a train at each station, null where it does not stop. */
const timesOf = (t: MareySpec['trains'][number], n: number): (number | null)[] =>
  Array.from({ length: n }, (_, i) => {
    const v = t.times?.[i];
    if (typeof v === 'number') return Number.isFinite(v) ? v / 60 : null;
    return hours(v);
  });

function draw(c: Ctx, s: MareySpec): void {
  const stations = (s.stations ?? []).filter((x) => isNum(x.km));
  const n = stations.length;
  if (!n) return;
  const F = c.theme.font;
  const kinds = [...new Set((s.trains ?? []).map((t) => t.kind ?? t.name))];
  const colorOf = (k: string, given?: string) => c.color(k, given, Math.max(0, kinds.indexOf(k)));
  const bottom = legend(
    c,
    kinds.map((k) => ({ name: k, color: colorOf(k, (s.trains ?? []).find((t) => (t.kind ?? t.name) === k)?.color) })),
    true,
  );
  const trains = (s.trains ?? [])
    .map((t) => ({ ...t, key: t.kind ?? t.name, at: timesOf(t, n) }))
    .filter((t) => !c.hidden.has(t.key));
  const all = (s.trains ?? []).flatMap((t) => timesOf(t, n).filter(isNum));
  if (!all.length) return;
  const t0 = Math.floor(Math.min(...all) * 2) / 2;
  const t1 = Math.max(t0 + 0.5, Math.ceil(Math.max(...all) * 2) / 2);
  const kms = stations.map((x) => x.km);
  const k0 = Math.min(...kms);
  const k1 = Math.max(k0 + 1, ...kms);
  const L = 10 + Math.min(c.w * 0.3, 120, Math.max(...stations.map((x) => textWidth(x.name, 11, F))));
  const R = c.w - 12;
  const T = 10;
  const B = Math.max(T + 10, c.h - bottom - 24);
  const x = linear({ min: t0, max: t1, ticks: [] }, L, R);
  const y = linear({ min: k0, max: k1, ticks: [] }, T, B);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  // Names far enough from the last one written, the two ends first.
  let last = -Infinity;
  stations.forEach((st, i) => {
    svgEl('line', { x1: L, x2: R, y1: y(st.km), y2: y(st.km), stroke: c.theme.grid }, back);
    const at = y(st.km);
    if (Math.abs(at - last) < 13 || (i < n - 1 && Math.abs(y(stations[n - 1].km) - at) < 13)) return;
    last = at;
    text(c, L - 6, at + 4, fit(st.name, L - 10, 11, F), back, { anchor: 'end', size: 11 });
  });
  const ticks: number[] = [];
  const raw = (t1 - t0) / Math.max(1, Math.floor((R - L) / 60));
  const step = [0.25, 0.5, 1, 2, 3, 6, 12, 24].find((v) => v >= raw) ?? 24;
  for (let t = Math.ceil(t0 / step) * step; t <= t1 + 1e-9; t += step) ticks.push(t);
  ticks.forEach((t) => {
    svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid, 'stroke-dasharray': '2 3' }, back);
    text(c, x(t), B + 16, clock(t), back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  });
  const g = series(c);
  trains.forEach((t, i) => {
    const color = colorOf(t.key, t.color);
    const pts = stations.map((st, j) => (isNum(t.at[j]) ? ([x(t.at[j]), y(st.km)] as [number, number]) : null));
    const d = linePath(pts.filter((p) => p !== null));
    const e = svgEl('g', { 'data-series': t.key, 'data-train': t.name }, g);
    svgEl('path', { d, stroke: 'transparent', 'stroke-width': 12, fill: 'none' }, e);
    const line = svgEl('path', { d, stroke: color, 'stroke-width': 2.2, fill: 'none', 'stroke-linejoin': 'round' }, e);
    trace(c, line, i * 120, 900);
    const dots = svgEl('g', {}, e);
    pts.forEach((p) => {
      if (p) svgEl('circle', { cx: p[0], cy: p[1], r: 2.6, fill: color }, dots);
    });
    appear(c, dots, i * 120 + 700, 300);
    tips(
      c,
      e,
      t.name,
      stations.flatMap((st, j) => (isNum(t.at[j]) ? [{ color, name: st.name, value: clock(t.at[j]) }] : [])),
    );
    if (s.onItemClick) clickable(e, t.name, () => s.onItemClick?.(t.name));
  });
}

export const marey: ChartDefinition<MareySpec> = {
  draw,
  describe: (s) => {
    const n = (s.stations ?? []).length;
    return (
      `${(s.trains ?? []).length} trains over ${n} stations: ` +
      (s.trains ?? [])
        .map((t) => {
          const at = timesOf(t, n).filter(isNum);
          return at.length ? `${t.name} ${clock(Math.min(...at))} to ${clock(Math.max(...at))}` : t.name;
        })
        .join(', ')
    );
  },
  table: (s) => {
    const n = (s.stations ?? []).length;
    return [
      ['Train', 'Kind', ...(s.stations ?? []).map((x) => x.name)],
      ...(s.trains ?? []).map((t): Cell[] => [
        t.name,
        t.kind ?? '',
        ...timesOf(t, n).map((v) => (isNum(v) ? clock(v) : null)),
      ]),
    ];
  },
};
