import { legend, text, type Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { areaPath, linePath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { linear, niceDomain } from '../../../core/scale.ts';
import type { EvChargeSpec } from '../../../specs/themes-living.ts';
import { appear, series, trace } from '../../shared.ts';
import { plot, scrub } from '../../health/kit.ts';
import { BLUE, clamp, fin, GOOD, halo, num } from './kit.ts';

const readings = (s: EvChargeSpec) =>
  (s.data ?? [])
    .filter((d) => Number.isFinite(d.minute) && Number.isFinite(d.soc) && Number.isFinite(d.power))
    .map((d) => ({ minute: d.minute, soc: clamp(d.soc, 0, 100), power: Math.max(0, d.power) }))
    .sort((a, b) => a.minute - b.minute);
/** Energy added, in kWh: the power summed over time. */
export function energyOf(s: EvChargeSpec): number {
  const r = readings(s);
  let e = 0;
  for (let i = 1; i < r.length; i++) e += (((r[i].power + r[i - 1].power) / 2) * (r[i].minute - r[i - 1].minute)) / 60;
  return e;
}
/** Minute at which the state of charge reaches the target; null if it does not. */
function reached(s: EvChargeSpec): number | null {
  const t = fin(s.target, 80);
  const r = readings(s);
  for (let i = 0; i < r.length; i++)
    if (r[i].soc >= t) {
      if (!i) return r[0].minute;
      const a = r[i - 1];
      return a.minute + ((t - a.soc) / (r[i].soc - a.soc || 1)) * (r[i].minute - a.minute);
    }
  return null;
}

function draw(c: Ctx, s: EvChargeSpec): void {
  const r = readings(s);
  if (r.length < 2) {
    text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const POWER = 'Power';
  const SOC = 'State of charge';
  const roomy = c.w >= 220 && c.h >= 140;
  const bottom = roomy
    ? legend(c, [
        { name: POWER, color: BLUE },
        { name: SOC, color: GOOD },
      ])
    : 0;
  const head = roomy ? 22 : 0;
  const t0 = r[0].minute;
  const t1 = Math.max(t0 + 1, r.at(-1)!.minute);
  const xd = niceDomain([t0, t1], { count: Math.max(2, Math.floor(c.w / 90)) });
  const yd = niceDomain([0, ...r.map((d) => d.power)], { zero: true, count: Math.max(2, Math.floor(c.h / 60)) });
  const p = plot(c, xd, yd, {
    x: (v) => `${num(c, v)} min`,
    y: (v) => num(c, v),
    yTitle: roomy ? 'kW' : undefined,
    top: head + 2,
    right: c.w >= 200 ? 40 : 10,
    bottom,
  });
  const soc = linear({ min: 0, max: 100, ticks: [] }, p.B, p.T);
  if (c.w >= 200)
    for (const v of [0, 50, 100]) text(c, p.R + 6, soc(v) + 4, `${v} %`, p.back, { size: 11, fill: GOOD });
  const g = series(c);
  const xs = r.map((d) => p.x(d.minute));
  // power: an area under its line
  const top = r.map((d, i): [number, number] => [xs[i], p.y(d.power)]);
  const area = svgEl(
    'path',
    {
      d: areaPath(
        top,
        xs.map((x): [number, number] => [x, p.B]),
      ),
      fill: BLUE,
      'fill-opacity': 0.22,
      'data-series': POWER,
    },
    g,
  );
  appear(c, area, 200, 700);
  const pl = svgEl(
    'path',
    { d: linePath(top), fill: 'none', stroke: BLUE, 'stroke-width': 2, 'data-series': POWER },
    g,
  );
  trace(c, pl);
  // the target, then the state of charge
  const target = clamp(fin(s.target, 80), 0, 100);
  const ty = soc(target);
  svgEl('line', { x1: p.L, x2: p.R, y1: ty, y2: ty, stroke: GOOD, 'stroke-dasharray': '6 4', 'stroke-width': 1.2 }, g);
  const at = reached(s);
  if (roomy)
    halo(
      c,
      text(c, p.L + 4, ty - 5, `${target} %${at != null ? ` at ${num(c, at - t0)} min` : ''}`, g, {
        size: 11,
        weight: 700,
        fill: GOOD,
      }),
    );
  const sl = svgEl(
    'path',
    {
      d: linePath(r.map((d, i): [number, number] => [xs[i], soc(d.soc)])),
      fill: 'none',
      stroke: GOOD,
      'stroke-width': 3,
      'stroke-linecap': 'round',
      'data-series': SOC,
    },
    g,
  );
  trace(c, sl, 150);
  if (at != null)
    svgEl('circle', { cx: p.x(at), cy: ty, r: 4, fill: GOOD, stroke: c.theme.surface, 'stroke-width': 2 }, g);
  if (roomy) {
    const kwh = energyOf(s);
    const bits = [
      `+${num(c, kwh, 1)} kWh in ${num(c, t1 - t0)} min`,
      `${num(c, r[0].soc)} → ${num(c, r.at(-1)!.soc)} %`,
    ];
    if (s.price != null && Number.isFinite(s.price)) bits.push(c.fmt(kwh * s.price));
    text(c, 4, 15, bits.join('  ·  '), c.svg, { size: 12, weight: 700, fill: c.theme.strong }).setAttribute(
      'data-part',
      'summary',
    );
  }
  scrub(
    c,
    p,
    xs,
    r.map((d) => soc(d.soc)),
    (i) => ({
      title: `${num(c, r[i].minute - t0)} min`,
      rows: [
        { color: GOOD, name: SOC, value: `${num(c, r[i].soc)} %` },
        { color: BLUE, name: POWER, value: `${num(c, r[i].power, 1)} kW` },
      ],
    }),
  );
}

export const evcharge: ChartDefinition<EvChargeSpec> = {
  draw,
  describe: (s) => {
    const r = readings(s);
    if (r.length < 2) return 'Charging session, no data';
    return `Charging session: ${r[0].soc} to ${r.at(-1)!.soc} % in ${r.at(-1)!.minute - r[0].minute} min, ${Math.round(energyOf(s) * 10) / 10} kWh, peak ${Math.max(...r.map((d) => d.power))} kW`;
  },
  table: (s) => [
    ['Minute', 'State of charge %', 'Power kW'],
    ...readings(s).map((d): Cell[] => [d.minute, d.soc, d.power]),
  ],
};
