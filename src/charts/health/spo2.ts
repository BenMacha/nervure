import { addMark, isNum, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { Spo2Spec } from '../../specs/health.ts';
import { appear, percent, series, tips, trace } from '../shared.ts';
import { ALERT, band, clockTicks, hhmm, LOW, minutes, OK, plot, scrub, stat, WATCH } from './kit.ts';

/** Drops of 3 points or more under the median of the ten minutes before: [first, last] indexes. */
export function drops(data: (number | null)[]): [number, number][] {
  const out: [number, number][] = [];
  let open = -1;
  data.forEach((v, i) => {
    const before = data
      .slice(Math.max(0, i - 10), i)
      .filter(isNum)
      .sort((a, b) => a - b);
    const base = before.length >= 3 ? before[before.length >> 1] : null;
    const low = isNum(v) && base !== null && v <= base - 3;
    if (low && open < 0) open = i;
    if (!low && open >= 0) {
      out.push([open, i - 1]);
      open = -1;
    }
  });
  if (open >= 0) out.push([open, data.length - 1]);
  return out;
}
const stats = (s: Spo2Spec) => {
  const v = (s.data ?? []).filter(isNum);
  const every = s.every && s.every > 0 ? s.every : 1;
  return {
    v,
    every,
    mean: v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0,
    min: v.length ? Math.min(...v) : 0,
    under: v.filter((x) => x < 90).length,
    drops: drops(s.data ?? []),
  };
};

function draw(c: Ctx, s: Spo2Spec): void {
  const data = s.data ?? [];
  const st = stats(s);
  if (!st.v.length) return;
  const start = minutes(s.start);
  const g = series(c);
  // Figures of the night above the plot.
  const cells: [string, string, string?][] = [
    ['Average', `${c.fmt(Math.round(st.mean * 10) / 10)} %`],
    ['Lowest', `${c.fmt(st.min)} %`, st.min < 90 ? ALERT : st.min < 95 ? WATCH : undefined],
    ['Drops', c.fmt(st.drops.length), st.drops.length ? ALERT : undefined],
    ['Under 90 %', percent(c, st.under, st.v.length)],
  ];
  const shown = c.w >= 360 ? cells : cells.slice(0, 3);
  shown.forEach(([label, value, color], i) =>
    stat(c, g, 10 + (i * (c.w - 20)) / shown.length, 12, label, value, color),
  );
  const t0 = start ?? 0;
  const t1 = t0 + Math.max(1, (data.length - 1) * st.every);
  const lo = Math.min(85, Math.floor(st.min / 5) * 5);
  const ticks: number[] = [];
  for (let t = lo; t <= 100; t += 5) ticks.push(t);
  const xt =
    start !== null ? clockTicks(t0, t1, c.w - 50) : clockTicks(0, t1, c.w - 50).filter((t) => t % 60 === 0 || t1 < 120);
  const p = plot(
    c,
    { min: t0, max: t1, ticks: xt },
    { min: lo, max: 100, ticks },
    { x: start !== null ? hhmm : (m) => `${c.fmt(m / 60)} h`, top: 44, y: (v) => `${v}` },
  );
  band(c, p, 95, 100, OK, 'Normal', 0.12);
  band(c, p, 90, 95, WATCH, 'Low', 0.14);
  band(c, p, lo, 90, ALERT, 'Very low', 0.1);
  const x = (i: number) => p.x(t0 + i * st.every);
  st.drops.forEach(([a, b]) => {
    const lowest = Math.min(...data.slice(a, b + 1).filter(isNum));
    const e = svgEl(
      'rect',
      {
        x: x(a) - 1,
        y: p.T,
        width: Math.max(2, x(b) - x(a) + 2),
        height: p.B - p.T,
        fill: ALERT,
        'fill-opacity': 0.16,
        'data-part': 'drop',
      },
      g,
    );
    svgEl('rect', { x: x(a) - 1, y: p.B - 4, width: Math.max(2, x(b) - x(a) + 2), height: 4, fill: ALERT }, g);
    appear(c, e, 900);
    tips(c, e, 'Drop', [
      {
        color: ALERT,
        name: start !== null ? `${hhmm(t0 + a * st.every)} – ${hhmm(t0 + b * st.every)}` : `${a * st.every} min`,
        value: `${lowest} %`,
      },
    ]);
  });
  const pts = data.map((v, i): [number, number] | null => (isNum(v) ? [x(i), p.y(Math.max(lo, v))] : null));
  const line = svgEl(
    'path',
    {
      d: linePath(pts),
      fill: 'none',
      stroke: c.color('SpO2', undefined, 5),
      'stroke-width': 1.5,
      'stroke-linejoin': 'round',
      'data-series': 'SpO2',
    },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 0, 1400);
  const kept = pts.map((q, i) => (q ? i : -1)).filter((i) => i >= 0);
  scrub(
    c,
    p,
    kept.map((i) => pts[i]![0]),
    kept.map((i) => pts[i]![1]),
    (n) => ({
      title: start !== null ? hhmm(t0 + kept[n] * st.every) : `${kept[n] * st.every} min`,
      rows: [{ color: LOW, name: 'SpO2', value: `${data[kept[n]]} %` }],
    }),
  );
  addMark(c, {
    label: `Lowest ${st.min} %`,
    title: 'Lowest',
    rows: [{ name: '', value: `${st.min} %` }],
    x: x(data.indexOf(st.min)),
    y: p.y(Math.max(lo, st.min)),
  });
}

export const spo2: ChartDefinition<Spo2Spec> = {
  draw,
  describe: (s) => {
    const st = stats(s);
    return st.v.length
      ? `Oxygen saturation, average ${Math.round(st.mean * 10) / 10} %, lowest ${st.min} %, ${st.drops.length} drops`
      : 'No saturation';
  },
  table: (s) => {
    const every = s.every && s.every > 0 ? s.every : 1;
    const start = minutes(s.start);
    return [
      ['Time', 'SpO2 (%)'],
      ...(s.data ?? []).map((v, i): Cell[] => [start !== null ? hhmm(start + i * every) : i * every, v]),
    ];
  },
};
