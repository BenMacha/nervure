import { clickable, inkOn, isNum, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { BusLineSpec, BusStop } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, grow, series, tips } from '../shared.ts';
import { clamp, halo, icon, label, num } from './kit.ts';

/** People on board after each stop. */
export function loads(s: BusLineSpec): number[] {
  let on = 0;
  return (s.stops ?? []).map((x) => (on = Math.max(0, on + Math.max(0, num(x.on)) - Math.max(0, num(x.off)))));
}

/** Name of a stop and its minutes from the first one. */
function named(c: Ctx, st: BusStop, x: number, y: number, e: Element, anchor: 'end' | 'middle'): SVGTextElement {
  const t = label(c, x, y, st.name, e, { anchor, size: 11, fill: c.theme.strong });
  if (isNum(st.minutes)) svgEl('tspan', { fill: c.theme.muted, 'font-size': 10 }, t, ` ${st.minutes}′`);
  return t;
}

function draw(c0: Ctx, s: BusLineSpec): void {
  const stops = s.stops ?? [];
  const n = stops.length;
  if (!n) return;
  const c = scaled(c0, 400, 210);
  const F = c.theme.font;
  const color = c.color(s.line ?? 'line', s.color, 0);
  const load = loads(s);
  const most = Math.max(1, ...load);
  const longest = Math.max(...stops.map((x) => textWidth(x.name, 11, F) + (isNum(x.minutes) ? 22 : 0)));
  const L0 = 24;
  const R = c.w - 24;
  const step0 = n > 1 ? (R - L0) / (n - 1) : 0;
  const slanted = n > 1 && longest > step0 - 8;
  const L = slanted ? Math.min(c.w * 0.3, L0 + longest * 0.6) : Math.max(L0, Math.min(c.w / 2, longest / 2 + 6));
  const right = slanted ? R : Math.min(R, c.w - longest / 2 - 6);
  const x = (i: number) => (n > 1 ? L + ((right - L) * i) / (n - 1) : c.w / 2);
  const y = Math.max(70, Math.min(c.h - 110, c.h * 0.45 + 10));
  const thick = (v: number) => 3 + (v / most) * Math.min(30, c.h * 0.08);
  const half = thick(most) / 2;
  const g = series(c);
  // Title: line badge and the two ends.
  if (s.line) {
    const w = Math.max(26, textWidth(s.line, 13, F) + 14);
    svgEl('rect', { x: 8, y: 8, width: w, height: 22, rx: 5, fill: color }, g);
    label(c, 8 + w / 2, 23, s.line, g, { anchor: 'middle', size: 13, weight: 700, fill: inkOn(color) });
    label(c, 16 + w, 23, fit(`${stops[0].name} → ${stops[n - 1].name}`, c.w - w - 30, 12, F), g, {
      size: 12,
      fill: c.theme.label,
    });
  }
  // The load on board between two stops: the band is as thick as it.
  for (let i = 1; i < n; i++) {
    const h = thick(load[i - 1]);
    const e = svgEl('g', { 'data-series': 'load' }, g);
    svgEl(
      'rect',
      { x: x(i - 1), y: y - h / 2, width: Math.max(0, x(i) - x(i - 1)), height: h, fill: color, 'fill-opacity': 0.85 },
      e,
    );
    if (x(i) - x(i - 1) > 26)
      halo(
        c,
        label(c, (x(i) + x(i - 1)) / 2, y - h / 2 - 5, c.fmt(load[i - 1]), e, {
          anchor: 'middle',
          size: 10,
          fill: c.theme.muted,
        }),
      );
    grow(c, e, x(i - 1), y, 'X', i * 90, 300);
    tips(c, e, `${stops[i - 1].name} → ${stops[i].name}`, [{ color, name: 'On board', value: c.fmt(load[i - 1]) }]);
  }
  const at = isNum(s.at) ? clamp(s.at, 0, n - 1) : null;
  stops.forEach((st, i) => {
    const e = svgEl('g', { 'data-stop': st.name }, g);
    const passed = at !== null && i <= at;
    svgEl(
      'circle',
      {
        cx: x(i),
        cy: y,
        r: 6,
        fill: passed ? color : c.theme.surface,
        stroke: i === 0 || i === n - 1 ? c.theme.strong : color,
        'stroke-width': 2.5,
      },
      e,
    );
    const ny = y + half + 14;
    if (slanted) {
      named(c, st, x(i) + 3, ny, e, 'end').setAttribute('transform', `rotate(-35 ${x(i) + 3} ${ny})`);
    } else named(c, st, x(i), ny + 4, e, 'middle');
    (st.connections ?? []).slice(0, 3).forEach((k, j) => {
      const w = Math.max(14, textWidth(k, 9, F) + 6);
      const bx = x(i) - w / 2 + (j - (Math.min(3, st.connections!.length) - 1) / 2) * (w + 2);
      svgEl('rect', { x: bx, y: y + half + 1, width: w, height: 11, rx: 3, fill: c.theme.muted }, e);
      label(c, bx + w / 2, y + half + 9.5, k, e, { anchor: 'middle', size: 9, weight: 700, fill: c.theme.surface });
    });
    appear(c, e, i * 90, 250);
    tips(c, e, st.name, [
      ...(isNum(st.minutes) ? [{ name: 'Minutes', value: c.fmt(st.minutes) }] : []),
      { color: '#3aa76d', name: 'Get on', value: c.fmt(num(st.on)) },
      { color: '#d1495b', name: 'Get off', value: c.fmt(num(st.off)) },
      ...(st.connections?.length ? [{ name: 'Connections', value: st.connections.join(', ') }] : []),
    ]);
    if (s.onItemClick) clickable(e, st.name, () => s.onItemClick?.(st.name));
  });
  if (at !== null) {
    // The vehicle, above the line, with a pin down to it.
    const bx =
      n > 1 ? x(Math.floor(at)) + (x(Math.min(n - 1, Math.floor(at) + 1)) - x(Math.floor(at))) * (at % 1) : x(0);
    const by = y - half - 38;
    const e = svgEl('g', { 'data-part': 'vehicle' }, g);
    svgEl('path', { d: `M${bx} ${by + 13}V${y - 4}`, stroke: c.theme.strong, 'stroke-width': 1.5 }, e);
    svgEl('circle', { cx: bx, cy: by, r: 13, fill: c.theme.strong }, e);
    icon(e, 'transport', bx, by, 17, c.theme.surface);
    if (c.anim) c.animate(e, [{ transform: `translate(${L - bx}px,0)` }, { transform: 'none' }], 900, 300);
    tips(c, e, s.line ? `Line ${s.line}` : 'Vehicle', [
      { name: 'Next stop', value: stops[Math.min(n - 1, Math.floor(at) + 1)].name },
    ]);
  }
}

export const busline: ChartDefinition<BusLineSpec> = {
  draw,
  describe: (s) => {
    const l = loads(s);
    return `${s.line ? `Line ${s.line}, ` : ''}${(s.stops ?? []).length} stops: ${(s.stops ?? []).map((x) => x.name).join(', ')}; most on board ${Math.max(0, ...l)}`;
  },
  table: (s) => {
    const l = loads(s);
    return [
      ['Stop', 'Minutes', 'On', 'Off', 'On board after'],
      ...(s.stops ?? []).map((x, i): Cell[] => [x.name, x.minutes ?? null, num(x.on), num(x.off), l[i]]),
    ];
  },
};
