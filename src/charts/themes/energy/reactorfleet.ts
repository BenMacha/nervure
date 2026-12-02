import { legend, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import { areaPath, linePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { labelStride } from '../../../core/scale.ts';
import type { ReactorFleetSpec, ReactorState } from '../../../specs/themes-energy.ts';
import { appear, percent, series, tips, trace } from '../../shared.ts';
import { ALERT, HIGH, LOW, OK, WATCH } from './kit.ts';

export const FLEET: Record<ReactorState, [string, string, number]> = {
  on: ['Running', OK, 1],
  reduced: ['Reduced power', WATCH, 0.5],
  refuel: ['Refuelling', LOW, 0],
  planned: ['Planned outage', HIGH, 0],
  forced: ['Forced outage', ALERT, 0],
};
const ORDER: ReactorState[] = ['on', 'reduced', 'refuel', 'planned', 'forced'];

/** Power available in each period: running units count in full, reduced ones by half. */
export function available(s: ReactorFleetSpec): number[] {
  return (s.periods ?? []).map((_, j) =>
    (s.data ?? []).reduce((a, d) => a + (d.capacity || 0) * (d.states?.[j] ? (FLEET[d.states[j]]?.[2] ?? 0) : 0), 0),
  );
}

function draw(c: Ctx, s: ReactorFleetSpec): void {
  const units = s.data ?? [];
  const periods = s.periods ?? [];
  if (!units.length || !periods.length) return;
  const unit = s.unit ?? 'MW';
  const F = c.theme.font;
  const used = ORDER.filter((k) => units.some((u) => u.states?.includes(k)));
  const lh =
    c.h >= 180
      ? legend(
          c,
          used.map((k) => ({ name: FLEET[k][0], color: FLEET[k][1] })),
        )
      : 0;
  const L = 8 + Math.min(c.w * 0.3, Math.max(...units.map((u) => textWidth(u.name, 11, F))));
  const R = c.w - 8;
  const strip = c.h - lh >= 160 ? Math.min(70, (c.h - lh) * 0.26) : 0;
  const T = 4;
  const B = c.h - lh - 20 - (strip ? strip + 10 : 0);
  const cw = (R - L) / periods.length;
  const ch = Math.max(1, (B - T) / units.length);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  const skipY = labelStride(units.length, B - T, 13);
  units.forEach((u, i) => {
    const y = T + i * ch;
    if (i % skipY === 0) text(c, L - 6, y + ch / 2 + 4, fit(u.name, L - 8, 11, F), back, { anchor: 'end', size: 11 });
    periods.forEach((p, j) => {
      const st = u.states?.[j];
      if (!st || !FLEET[st]) return;
      const [name, color] = FLEET[st];
      const e = svgEl(
        'rect',
        {
          x: L + j * cw + 0.5,
          y: y + 0.5,
          width: Math.max(0.5, cw - 1),
          height: Math.max(0.5, ch - 1),
          rx: Math.min(2, cw / 4, ch / 4),
          fill: color,
          'fill-opacity': st === 'on' ? 0.75 : 0.95,
          'data-series': name,
        },
        g,
      );
      appear(c, e, Math.min(900, j * 18 + i * 10), 250);
      tips(c, e, `${u.name}, ${p}`, [
        { color, name: 'State', value: name },
        { name: 'Available', value: `${c.fmt(Math.round(u.capacity * FLEET[st][2]))} of ${c.fmt(u.capacity)} ${unit}` },
      ]);
    });
  });
  const every = labelStride(periods.length, R - L, 10 + Math.max(...periods.map((p) => textWidth(p, 10, F))));
  periods.forEach((p, j) => {
    if (j % every === 0)
      text(c, L + (j + 0.5) * cw, B + 14, p, back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  });
  if (!strip) return;
  // Power available over the periods, against the capacity of the fleet.
  const cap = units.reduce((a, u) => a + (u.capacity || 0), 0);
  const av = available(s);
  const y0 = B + 24;
  const y1 = y0 + strip;
  const y = (v: number) => y1 - (v / (cap || 1)) * strip;
  const x = (j: number) => L + (j + 0.5) * cw;
  svgEl('line', { x1: L, x2: R, y1: y(cap), y2: y(cap), stroke: c.theme.grid, 'stroke-dasharray': '4 3' }, back);
  svgEl('line', { x1: L, x2: R, y1: y1, y2: y1, stroke: c.theme.grid }, back);
  text(c, L - 6, y0 + 4, '100 %', back, { anchor: 'end', size: 10, fill: c.theme.muted });
  text(c, L - 6, y1, 'Available', back, { anchor: 'end', size: 10, fill: c.theme.muted });
  const color = c.color('Available', s.color, 0);
  const pts = av.map((v, j): [number, number] => [x(j), y(v)]);
  const area = svgEl(
    'path',
    {
      d: areaPath(
        pts,
        pts.map(([px]) => [px, y1]),
      ),
      fill: color,
      'fill-opacity': 0.2,
    },
    g,
  );
  area.setAttribute('pointer-events', 'none');
  const line = svgEl(
    'path',
    { d: linePath(pts), fill: 'none', stroke: color, 'stroke-width': 2, 'data-series': 'Available' },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 500, 1000);
  const low = av.indexOf(Math.min(...av));
  const dot = svgEl(
    'circle',
    { cx: x(low), cy: y(av[low]), r: 4, fill: color, stroke: c.theme.surface, 'stroke-width': 1.5 },
    g,
  );
  tips(c, dot, `Lowest, ${periods[low]}`, [
    { color, name: 'Available', value: `${c.fmt(Math.round(av[low]))} ${unit} · ${percent(c, av[low], cap)}` },
  ]);
}

export const reactorfleet: ChartDefinition<ReactorFleetSpec> = {
  draw,
  describe: (s) => {
    const av = available(s);
    const cap = (s.data ?? []).reduce((a, u) => a + (u.capacity || 0), 0);
    return av.length && cap
      ? `Reactor fleet, ${(s.data ?? []).length} units, lowest availability ${Math.round((Math.min(...av) / cap) * 100)} %`
      : 'No fleet';
  },
  table: (s) => [
    ['Unit', `Capacity (${s.unit ?? 'MW'})`, ...(s.periods ?? [])],
    ...(s.data ?? []).map((u): Cell[] => [
      u.name,
      u.capacity,
      ...(s.periods ?? []).map((_, j) => u.states?.[j] ?? null),
    ]),
    ['Available', null, ...available(s).map((v) => Math.round(v))],
  ],
};
