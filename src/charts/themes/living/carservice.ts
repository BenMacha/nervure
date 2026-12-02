import { clickable, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { labelStride, linear, niceDomain } from '../../../core/scale.ts';
import type { CarServiceSpec } from '../../../specs/themes-living.ts';
import { appear, series, tips } from '../../shared.ts';
import { BLUE, fin, GOOD, halo, HIGH, icon, label, num, VIOLET, WATCH } from './kit.ts';

type Event = CarServiceSpec['events'][number];
const KINDS: Record<string, [icon: string, color: string]> = {
  service: ['wrench', BLUE],
  tyres: ['tyre', '#5c6b7a'],
  brakes: ['brake', HIGH],
  inspection: ['check', GOOD],
  repair: ['wrench', '#d1495b'],
  battery: ['bolt', VIOLET],
};
const kindOf = (e: Event) => KINDS[e.kind ?? 'service'] ?? KINDS.service;
const events = (s: CarServiceSpec) => (s.events ?? []).filter((e) => Number.isFinite(e.at)).sort((a, b) => a.at - b.at);
const isDone = (s: CarServiceSpec, e: Event) => e.done ?? e.at <= fin(s.odometer);

function draw(c: Ctx, s: CarServiceSpec): void {
  const list = events(s);
  const odo = Math.max(0, fin(s.odometer));
  const unit = s.unit ?? 'km';
  const F = c.theme.font;
  const roomy = c.h >= 150 && c.w >= 240;
  const L = 14;
  const R = c.w - 14;
  const xd = niceDomain([0, odo, ...list.map((e) => e.at)], { count: Math.max(2, Math.floor((R - L) / 90)) });
  const x = linear(xd, L, R);
  const road = roomy ? c.h * 0.54 : c.h / 2;
  const rh = Math.max(6, Math.min(22, c.h * 0.1));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  svgEl('rect', { x: L - 6, y: road - rh / 2, width: R - L + 12, height: rh, rx: rh / 2, fill: c.theme.grid }, back);
  svgEl(
    'line',
    { x1: L, x2: R, y1: road, y2: road, stroke: c.theme.surface, 'stroke-width': 1.5, 'stroke-dasharray': '10 8' },
    back,
  );
  // the part already driven
  svgEl(
    'rect',
    {
      x: L - 6,
      y: road - rh / 2,
      width: Math.max(0, x(odo) - L + 6),
      height: rh,
      rx: rh / 2,
      fill: c.theme.muted,
      opacity: 0.45,
    },
    back,
  );
  if (roomy) {
    const every = labelStride(xd.ticks.length, R - L, 70);
    xd.ticks.forEach((t, i) => {
      const last = i === xd.ticks.length - 1;
      if (i % every === 0)
        text(c, last ? R : x(t), c.h - 6, `${num(c, t)} ${unit}`, back, {
          anchor: last ? 'end' : i ? 'middle' : 'start',
          size: 11,
          fill: c.theme.muted,
        });
    });
  }
  const g = series(c);
  // pins above for the work done, below for the work planned, on lanes so that names do not meet
  const lanes = roomy ? Math.max(1, Math.min(3, Math.floor((c.h * 0.4 - 20) / 26))) : 1;
  const ends: Record<string, number[]> = {
    up: Array.from({ length: lanes }, () => -1e9),
    down: Array.from({ length: lanes }, () => -1e9),
  };
  const names: (() => void)[] = [];
  list.forEach((e, i) => {
    const done = isDone(s, e);
    const side = done ? 'up' : 'down';
    const ex = x(e.at);
    // the name on the right of its pin, or on the left near the end
    const rr = roomy ? 11 : 6;
    const w = Math.min(140, textWidth(e.name, 11, F)) + 6;
    const right = ex + rr + 4 + w < c.w;
    const [x0, x1] = right ? [ex - rr, ex + rr + 4 + w] : [ex - rr - 4 - w, ex + rr];
    let lane = ends[side].findIndex((end) => x0 > end + 4);
    const named = roomy && lane >= 0;
    if (lane < 0) lane = i % lanes;
    ends[side][lane] = Math.max(ends[side][lane], named ? x1 : ex + rr);
    const room = done ? road - rh / 2 - 24 : c.h - (road + rh / 2) - (roomy ? 40 : 4);
    const len = Math.max(8, Math.min(room, (roomy ? 22 : 12) + lane * 26));
    const py = done ? road - rh / 2 - len : road + rh / 2 + len;
    const [ico, color] = kindOf(e);
    const pin = svgEl('g', { 'data-series': e.name, 'data-part': done ? 'done' : 'planned' }, g);
    svgEl(
      'line',
      {
        x1: ex,
        x2: ex,
        y1: done ? road - rh / 2 : road + rh / 2,
        y2: py,
        stroke: color,
        'stroke-width': 1.5,
        'stroke-dasharray': done ? undefined : '3 3',
      },
      pin,
    );
    svgEl(
      'circle',
      { cx: ex, cy: py, r: rr, fill: done ? color : c.theme.surface, stroke: color, 'stroke-width': 2 },
      pin,
    );
    if (roomy) icon(pin, ico, ex, py, 14, done ? '#ffffff' : color);
    if (named)
      names.push(() =>
        halo(
          c,
          label(c, right ? ex + rr + 4 : ex - rr - 4, py + 4, fit(e.name, 140, 11, F), nameLayer, {
            anchor: right ? 'start' : 'end',
            size: 11,
            weight: 600,
            fill: c.theme.strong,
          }),
        ),
      );
    appear(c, pin, i * 80, 300);
    const rows = [
      { color, name: done ? 'Done at' : 'Due at', value: `${num(c, e.at)} ${unit}` },
      ...(e.date ? [{ name: 'Date', value: e.date }] : []),
      ...(e.cost != null && Number.isFinite(e.cost) ? [{ name: 'Cost', value: c.fmt(e.cost) }] : []),
      ...(!done ? [{ name: 'In', value: `${num(c, Math.max(0, e.at - odo))} ${unit}` }] : []),
    ];
    tips(c, pin, e.name, rows);
    if (s.onItemClick) clickable(pin, e.name, () => s.onItemClick!(e.name));
  });
  // the names over every line, so that their outline hides the lines they cross
  const nameLayer = svgEl('g', { 'data-part': 'names' }, g);
  names.forEach((f) => f());
  // where the car is now
  const now = svgEl('g', { 'data-part': 'now' }, g);
  const cx = x(odo);
  svgEl('circle', { cx, cy: road, r: Math.max(7, rh * 0.75), fill: c.theme.strong }, now);
  icon(now, 'car', cx, road, Math.max(10, rh * 0.95), c.theme.surface);
  tips(c, now, 'Now', [{ name: 'Odometer', value: `${num(c, odo)} ${unit}` }]);
  if (roomy) {
    const next = list.find((e) => !isDone(s, e));
    const spent = list.filter((e) => isDone(s, e)).reduce((t, e) => t + fin(e.cost), 0);
    const bits = [`${num(c, odo)} ${unit} now`];
    if (next) bits.push(`next: ${next.name} in ${num(c, Math.max(0, next.at - odo))} ${unit}`);
    if (spent > 0) bits.push(`${c.fmt(spent)} spent`);
    const t = text(c, 4, 15, fit(bits.join('  ·  '), c.w - 8, 12, F), c.svg, {
      size: 12,
      weight: 700,
      fill: c.theme.strong,
    });
    t.setAttribute('data-part', 'summary');
    if (next && next.at - odo < 1500) t.setAttribute('fill', WATCH);
  }
}

export const carservice: ChartDefinition<CarServiceSpec> = {
  draw,
  describe: (s) => {
    const list = events(s);
    const next = list.find((e) => !isDone(s, e));
    return `Car service log at ${fin(s.odometer)} ${s.unit ?? 'km'}: ${list.filter((e) => isDone(s, e)).length} done, ${list.filter((e) => !isDone(s, e)).length} planned${next ? `; next ${next.name} at ${next.at}` : ''}`;
  },
  table: (s) => [
    ['Work', 'Odometer', 'Date', 'Cost', 'State'],
    ...events(s).map((e): Cell[] => [e.name, e.at, e.date ?? '', e.cost ?? null, isDone(s, e) ? 'done' : 'planned']),
  ],
};
