import { addMark, isNum, text, type Ctx, type Row } from '../../../core/context.ts';
import { nextId, svgEl } from '../../../core/dom.ts';
import { linePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { SunPathSpec } from '../../../specs/themes-energy.ts';
import { appear, series, tips, trace } from '../../shared.ts';
import { halo, hhmm, minutes } from './kit.ts';

const SUN = '#f2b134';
const DUSK = '#e9875b';
const NIGHT = '#3f5fb8';
const MOON = '#9aa5c4';

const span = (a: number, b: number) => (b >= a ? b - a : b + 1440 - a);
const length = (m: number) => `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}`;

function draw(c: Ctx, s: SunPathSpec): void {
  const rise = minutes(s.sunrise);
  const set = minutes(s.sunset);
  if (rise === null || set === null || set <= rise) return;
  const L = 14;
  const R = Math.max(L + 10, c.w - 14);
  const top = c.h >= 160 ? 42 : 8;
  const B = Math.max(top + 10, c.h - 26);
  const H = Math.max(4, (B - top) * 0.78);
  const horizon = top + H + 4;
  const depth = Math.max(2, B - horizon - 2);
  const x = (m: number) => L + (m / 1440) * (R - L);
  const noon = (rise + set) / 2;
  const height = (m: number) => {
    if (m >= rise && m <= set) return Math.sin((Math.PI * (m - rise)) / (set - rise));
    const night = 1440 - (set - rise);
    const t = m > set ? m - set : m + 1440 - set;
    return -Math.sin((Math.PI * t) / night) * 0.9;
  };
  const y = (m: number) => {
    const h = height(m);
    return h >= 0 ? horizon - h * H : horizon - h * depth;
  };
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  // Sky of the day and the twilights, on the horizon.
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const grad = svgEl('linearGradient', { id, x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
  svgEl('stop', { offset: 0, 'stop-color': SUN, 'stop-opacity': 0.22 }, grad);
  svgEl('stop', { offset: 1, 'stop-color': SUN, 'stop-opacity': 0.04 }, grad);
  svgEl('rect', { x: x(rise), y: top, width: x(set) - x(rise), height: horizon - top, fill: `url(#${id})` }, back);
  svgEl('rect', { x: L, y: horizon, width: R - L, height: B - horizon, fill: NIGHT, 'fill-opacity': 0.1 }, back);
  const dawn = minutes(s.dawn);
  const dusk = minutes(s.dusk);
  const g = series(c);
  const twilight = (a: number, b: number, name: string, t: string) => {
    const e = svgEl(
      'rect',
      {
        x: x(a),
        y: top,
        width: Math.max(1, x(b) - x(a)),
        height: Math.max(1, B - top),
        fill: DUSK,
        'fill-opacity': 0.16,
        'data-part': 'twilight',
      },
      g,
    );
    tips(c, e, name, [{ color: DUSK, name: t, value: length(b - a) }]);
  };
  if (dawn !== null && dawn < rise) twilight(dawn, rise, 'Dawn', `${hhmm(dawn)} – ${hhmm(rise)}`);
  if (dusk !== null && dusk > set) twilight(set, dusk, 'Dusk', `${hhmm(set)} – ${hhmm(dusk)}`);
  svgEl('line', { x1: L, x2: R, y1: horizon, y2: horizon, stroke: c.theme.label, 'stroke-width': 1.2 }, back);
  const every = (R - L) / 8 > 34 ? 180 : (R - L) / 4 > 34 ? 360 : 720;
  if (R - L >= 120)
    for (let m = 0; m <= 1440; m += every) {
      svgEl('line', { x1: x(m), x2: x(m), y1: B - 3, y2: B + 3, stroke: c.theme.grid }, back);
      text(c, x(m), B + 17, hhmm(m === 1440 ? 0 : m), back, {
        anchor: m === 0 ? 'start' : m === 1440 ? 'end' : 'middle',
        size: 11,
        fill: c.theme.muted,
      });
    }
  // The path of the sun: solid over the horizon, dotted under it.
  const day: [number, number][] = [];
  for (let m = rise; m <= set; m += (set - rise) / 60) day.push([x(m), y(m)]);
  const nightPts = (a: number, b: number) => {
    const out: [number, number][] = [];
    for (let m = a; m <= b + 0.01; m += Math.max(5, (b - a) / 30)) out.push([x(m), y(m)]);
    return out;
  };
  const under = svgEl(
    'path',
    {
      d: `${linePath(nightPts(0, rise))}${linePath(nightPts(set, 1440))}`,
      fill: 'none',
      stroke: c.theme.muted,
      'stroke-width': 1.2,
      'stroke-dasharray': '2 4',
    },
    g,
  );
  under.setAttribute('pointer-events', 'none');
  const arc = svgEl(
    'path',
    { d: linePath(day), fill: 'none', stroke: SUN, 'stroke-width': 3, 'stroke-linecap': 'round', 'data-series': 'Sun' },
    g,
  );
  arc.setAttribute('pointer-events', 'none');
  trace(c, arc, 0, 1200);
  // The moon, when it is up.
  const mr = minutes(s.moonrise);
  const ms = minutes(s.moonset);
  if (mr !== null && ms !== null) {
    const up = span(mr, ms);
    const my = (m: number) => {
      const t = span(mr, m) / (up || 1);
      return horizon - Math.sin(Math.PI * Math.min(1, t)) * H * 0.6;
    };
    const pts: ([number, number] | null)[] = [];
    for (let k = 0; k <= 60; k++) {
      const m = (mr + (up * k) / 60) % 1440;
      if (k && m < (mr + (up * (k - 1)) / 60) % 1440) pts.push(null);
      pts.push([x(m), my(m)]);
    }
    const moon = svgEl(
      'path',
      {
        d: linePath(pts),
        fill: 'none',
        stroke: MOON,
        'stroke-width': 1.6,
        'stroke-dasharray': '6 4',
        'data-series': 'Moon',
      },
      g,
    );
    moon.setAttribute('pointer-events', 'none');
    appear(c, moon, 900);
  }
  const point = (m: number, yy: number, color: string, title: string, rows: Row[], r = 5) => {
    const e = svgEl('circle', { cx: x(m), cy: yy, r, fill: color, stroke: c.theme.surface, 'stroke-width': 1.5 }, g);
    tips(c, e, title, rows);
    return e;
  };
  point(rise, horizon, SUN, 'Sunrise', [{ color: SUN, name: '', value: hhmm(rise) }]);
  point(set, horizon, SUN, 'Sunset', [{ color: SUN, name: '', value: hhmm(set) }]);
  point(
    noon,
    y(noon),
    SUN,
    'Solar noon',
    [
      { color: SUN, name: 'Time', value: hhmm(noon) },
      ...(isNum(s.noonAltitude) ? [{ name: 'Height of the sun', value: `${c.fmt(s.noonAltitude)}°` }] : []),
    ],
    3.5,
  );
  if (mr !== null) point(mr, horizon, MOON, 'Moonrise', [{ color: MOON, name: '', value: hhmm(mr) }], 4);
  if (ms !== null) point(ms, horizon, MOON, 'Moonset', [{ color: MOON, name: '', value: hhmm(ms) }], 4);
  const now = minutes(s.now);
  if (now !== null) {
    const up = now >= rise && now <= set;
    const sun = svgEl('g', { 'data-part': 'now' }, g);
    if (up) svgEl('circle', { cx: x(now), cy: y(now), r: 13, fill: SUN, 'fill-opacity': 0.25 }, sun);
    svgEl(
      'circle',
      { cx: x(now), cy: y(now), r: 8, fill: up ? SUN : NIGHT, stroke: c.theme.surface, 'stroke-width': 2 },
      sun,
    );
    appear(c, sun, 1200);
    const left = up
      ? `${length(set - now)} of daylight left`
      : now < rise
        ? `Sunrise in ${length(rise - now)}`
        : 'After sunset';
    addMark(c, {
      x: x(now),
      y: y(now),
      title: `Now, ${hhmm(now)}`,
      rows: [{ name: '', value: left }],
      label: `Now ${hhmm(now)}, ${left}`,
    });
  }
  // Figures of the day.
  const daylight = set - rise;
  if (c.w >= 160 && top > 8) {
    halo(c, (x(rise) + x(set)) / 2, 16, `${length(daylight)} of daylight`, back, {
      anchor: 'middle',
      size: 14,
      weight: 700,
      fill: c.theme.strong,
    });
    if (isNum(s.previous)) {
      const d = Math.round(daylight - s.previous);
      text(c, (x(rise) + x(set)) / 2, 30, `${d >= 0 ? '+' : '−'}${Math.abs(d)} min since yesterday`, back, {
        anchor: 'middle',
        size: 11,
        fill: c.theme.muted,
      });
    }
  }
  if (c.w >= 240) {
    halo(c, x(rise) - 6, horizon - 10, hhmm(rise), g, { anchor: 'end', size: 11, weight: 700, fill: c.theme.label });
    halo(c, x(set) + 6, horizon - 10, hhmm(set), g, { anchor: 'start', size: 11, weight: 700, fill: c.theme.label });
  }
}

export const sunpath: ChartDefinition<SunPathSpec> = {
  draw,
  describe: (s) => {
    const rise = minutes(s.sunrise);
    const set = minutes(s.sunset);
    return rise !== null && set !== null && set > rise
      ? `Sunrise ${hhmm(rise)}, sunset ${hhmm(set)}, ${length(set - rise)} of daylight`
      : 'No sun times';
  },
  table: (s) => {
    const rows: Cell[][] = [['Event', 'Time']];
    const add = (name: string, v: string | undefined) => {
      if (minutes(v) !== null) rows.push([name, hhmm(minutes(v)!)]);
    };
    add('Dawn', s.dawn);
    add('Sunrise', s.sunrise);
    add('Sunset', s.sunset);
    add('Dusk', s.dusk);
    add('Moonrise', s.moonrise);
    add('Moonset', s.moonset);
    add('Now', s.now);
    return rows;
  },
};
