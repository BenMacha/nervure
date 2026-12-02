import { legend, type Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { areaPath, linePath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { VolConeSpec } from '../../../specs/themes-living.ts';
import { appear, series, trace } from '../../shared.ts';
import { names, plot, scrub } from '../../health/kit.ts';
import { BAD, BLUE, fin, nothing, num } from './kit.ts';

export interface Cone {
  window: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  now: number;
}
const quantile = (v: number[], p: number) => {
  const i = (v.length - 1) * p;
  const k = Math.floor(i);
  return v[k] + (v[Math.min(k + 1, v.length - 1)] - v[k]) * (i - k);
};
/** Volatility (yearly, in %) of each window: its range over the past and its value now. */
export function cones(s: VolConeSpec): Cone[] {
  const prices = (s.prices ?? []).filter((v) => Number.isFinite(v) && v > 0);
  const ret = prices.slice(1).map((p, i) => Math.log(p / prices[i]));
  const year = Math.max(1, fin(s.year, 365));
  const windows = (s.windows?.length ? s.windows : [7, 14, 30, 60, 90])
    .filter((w) => w >= 2 && w < ret.length)
    .sort((a, b) => a - b);
  return windows.map((w) => {
    const vols: number[] = [];
    for (let end = w; end <= ret.length; end++) {
      const part = ret.slice(end - w, end);
      const m = part.reduce((a, b) => a + b, 0) / w;
      const sd = Math.sqrt(part.reduce((a, b) => a + (b - m) ** 2, 0) / (w - 1));
      vols.push(sd * Math.sqrt(year) * 100);
    }
    const now = vols[vols.length - 1];
    vols.sort((a, b) => a - b);
    return {
      window: w,
      min: vols[0],
      q1: quantile(vols, 0.25),
      median: quantile(vols, 0.5),
      q3: quantile(vols, 0.75),
      max: vols[vols.length - 1],
      now,
    };
  });
}

function draw(c: Ctx, s: VolConeSpec): void {
  const list = cones(s);
  if (!list.length) {
    nothing(c);
    return;
  }
  const RANGE = 'Lowest to highest';
  const MIDDLE = 'Middle half';
  const MEDIAN = 'Median';
  const NOW = 'Now';
  const roomy = c.w >= 220 && c.h >= 140;
  const bottom =
    s.legend !== false && roomy
      ? legend(c, [
          { name: RANGE, color: '#a8c6e8' },
          { name: MIDDLE, color: '#6fa3d8' },
          { name: MEDIAN, color: BLUE },
          { name: NOW, color: BAD },
        ])
      : 0;
  const yd = niceDomain([0, ...list.map((d) => d.max), ...list.map((d) => d.now)], {
    zero: true,
    count: Math.max(2, Math.floor(c.h / 60)),
  });
  const p = plot(c, names(list.length), yd, {
    x: (i) => (list[i] ? `${list[i].window} d` : ''),
    y: (v) => `${num(c, v)} %`,
    yTitle: roomy ? 'Volatility a year' : undefined,
    bottom,
  });
  const g = series(c);
  const xs = list.map((_, i) => p.x(i));
  const band = (lo: (d: Cone) => number, hi: (d: Cone) => number, color: string, name: string, delay: number) => {
    const e = svgEl(
      'path',
      {
        d: areaPath(
          list.map((d, i): [number, number] => [xs[i], p.y(hi(d))]),
          list.map((d, i): [number, number] => [xs[i], p.y(lo(d))]),
          'smooth',
        ),
        fill: color,
        'fill-opacity': 0.55,
        'data-series': name,
      },
      g,
    );
    appear(c, e, delay, 500);
  };
  band(
    (d) => d.min,
    (d) => d.max,
    '#a8c6e8',
    RANGE,
    0,
  );
  band(
    (d) => d.q1,
    (d) => d.q3,
    '#6fa3d8',
    MIDDLE,
    150,
  );
  const med = svgEl(
    'path',
    {
      d: linePath(list.map((d, i): [number, number] => [xs[i], p.y(d.median)])),
      fill: 'none',
      stroke: BLUE,
      'stroke-width': 2,
      'stroke-dasharray': '6 4',
      'data-series': MEDIAN,
    },
    g,
  );
  appear(c, med, 300, 300);
  const now = svgEl(
    'path',
    {
      d: linePath(list.map((d, i): [number, number] => [xs[i], p.y(d.now)])),
      fill: 'none',
      stroke: BAD,
      'stroke-width': 3,
      'stroke-linejoin': 'round',
      'data-series': NOW,
    },
    g,
  );
  trace(c, now, 400);
  list.forEach((d, i) =>
    svgEl('circle', { cx: xs[i], cy: p.y(d.now), r: 4, fill: BAD, stroke: c.theme.surface, 'stroke-width': 1.5 }, g),
  );
  const pct = (v: number) => `${num(c, v, 1)} %`;
  scrub(
    c,
    p,
    xs,
    list.map((d) => p.y(d.now)),
    (i) => {
      const d = list[i];
      const rank = d.now >= d.q3 ? 'high' : d.now <= d.q1 ? 'low' : 'usual';
      return {
        title: `${d.window} days`,
        rows: [
          { color: BAD, name: NOW, value: `${pct(d.now)} (${rank})` },
          { color: BLUE, name: MEDIAN, value: pct(d.median) },
          { color: '#6fa3d8', name: MIDDLE, value: `${pct(d.q1)} – ${pct(d.q3)}` },
          { color: '#a8c6e8', name: RANGE, value: `${pct(d.min)} – ${pct(d.max)}` },
        ],
      };
    },
  );
}

export const volcone: ChartDefinition<VolConeSpec> = {
  draw,
  describe: (s) => {
    const list = cones(s);
    if (!list.length) return 'Volatility cone, not enough prices';
    const d = list[0];
    return `Volatility cone over ${list.length} windows; ${d.window} days now ${Math.round(d.now)} %, usually ${Math.round(d.q1)} to ${Math.round(d.q3)} %`;
  },
  table: (s) => [
    ['Window days', 'Min %', 'Q1 %', 'Median %', 'Q3 %', 'Max %', 'Now %'],
    ...cones(s).map((d): Cell[] => [
      d.window,
      ...[d.min, d.q1, d.median, d.q3, d.max, d.now].map((v) => Math.round(v * 100) / 100),
    ]),
  ],
};
