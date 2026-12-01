import { clickable, inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { labelStride } from '../../core/scale.ts';
import type { RoomsSpec } from '../../specs/places.ts';
import { appear, grow, series, tips } from '../shared.ts';
import { RED, clock, hours, num, pct } from './kit.ts';

const span = (s: RoomsSpec): [number, number] => {
  const a = Math.max(0, Math.min(23, Math.floor(num(s.start, 8))));
  const b = Math.max(a + 1, Math.min(24, Math.ceil(num(s.end, 19))));
  return [a, b];
};
const booked = (s: RoomsSpec) =>
  (s.bookings ?? []).flatMap((b) => {
    const from = hours(b.from);
    const to = hours(b.to);
    return from === null || to === null || to <= from ? [] : [{ ...b, a: from, b: to }];
  });
/** Share of the shown hours that a room is taken, overlaps counted once. */
function taken(s: RoomsSpec, room: string): number {
  const [a, b] = span(s);
  const l = booked(s)
    .filter((x) => x.room === room)
    .map((x) => [Math.max(a, x.a), Math.min(b, x.b)])
    .filter(([p, q]) => q > p)
    .sort((p, q) => p[0] - q[0]);
  let t = 0;
  let end = a;
  for (const [p, q] of l) {
    if (q > end) t += q - Math.max(p, end);
    end = Math.max(end, q);
  }
  return t / (b - a);
}

function draw(c: Ctx, s: RoomsSpec): void {
  const rooms = s.rooms ?? [];
  if (!rooms.length) return;
  const [h0, h1] = span(s);
  const F = c.theme.font;
  const names = rooms.map((r) => (r.seats ? `${r.name} · ${r.seats}` : r.name));
  const L = 10 + Math.min(c.w * 0.3, Math.max(...names.map((n) => textWidth(n, 11, F))));
  const R = c.w - 52;
  const T = 22;
  const B = c.h - 4;
  const step = (B - T) / rooms.length;
  const x = (h: number) => L + ((h - h0) / (h1 - h0)) * (R - L);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const every = labelStride(h1 - h0 + 1, R - L, 40);
  for (let h = h0; h <= h1; h++) {
    svgEl('line', { x1: x(h), x2: x(h), y1: T, y2: B, stroke: c.theme.grid }, back);
    if ((h - h0) % every === 0)
      text(c, x(h), T - 8, clock(h), back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  }
  text(c, c.w - 2, T - 8, 'Taken', back, { anchor: 'end', size: 10, fill: c.theme.muted });
  const now = hours(s.now);
  const color = c.color('Booked', undefined, 0);
  const g = series(c);
  rooms.forEach((room, i) => {
    const y = T + i * step;
    const row = svgEl('g', { 'data-room': room.name }, back);
    svgEl(
      'rect',
      {
        x: L,
        y: y + 1,
        width: Math.max(0, R - L),
        height: Math.max(0, step - 2),
        fill: i % 2 ? 'transparent' : c.theme.grid,
        'fill-opacity': 0.35,
      },
      row,
    );
    text(c, L - 8, y + step / 2 + 4, fit(names[i], L - 10, 11, F), row, { anchor: 'end', size: 11 });
    const share = taken(s, room.name);
    text(c, c.w - 2, y + step / 2 + 4, pct(share), row, {
      anchor: 'end',
      size: 11,
      weight: 700,
      fill: share > 0.75 ? RED : c.theme.strong,
    });
    if (s.onItemClick) clickable(row, room.name, () => s.onItemClick?.(room.name));
  });
  booked(s).forEach((b, k) => {
    const i = rooms.findIndex((r) => r.name === b.room);
    const a = Math.max(h0, b.a);
    const z = Math.min(h1, b.b);
    if (i < 0 || z <= a) return;
    const y = T + i * step + step * 0.14;
    const w = Math.max(1, x(z) - x(a) - 2);
    const h = Math.max(1, step * 0.72);
    const past = now !== null && b.b <= now;
    const e = svgEl('g', { 'data-series': b.room }, g);
    const box = svgEl(
      'rect',
      { x: x(a) + 1, y, width: w, height: h, rx: Math.min(5, h / 3), fill: color, 'fill-opacity': past ? 0.45 : 1 },
      e,
    );
    grow(c, box, x(a), y, 'X', Math.min(900, i * 90 + k * 15), 400);
    if (b.title && w > 30 && h > 13)
      appear(
        c,
        text(c, x(a) + 6, y + h / 2 + 4, fit(b.title, w - 10, Math.min(11, h * 0.6), F), e, {
          size: Math.min(11, h * 0.6),
          fill: past ? c.theme.strong : inkOn(color),
        }),
        500,
      );
    const seats = rooms[i].seats;
    tips(c, e, b.title ?? b.room, [
      { color, name: b.room, value: `${clock(b.a)} – ${clock(b.b)}` },
      ...(b.people !== undefined
        ? [{ name: 'People', value: seats ? `${b.people} of ${seats}` : String(b.people) }]
        : []),
    ]);
  });
  if (now !== null && now >= h0 && now <= h1) {
    svgEl('line', { x1: x(now), x2: x(now), y1: T - 3, y2: B, stroke: RED, 'stroke-width': 2 }, g).setAttribute(
      'pointer-events',
      'none',
    );
    svgEl('circle', { cx: x(now), cy: T - 3, r: 3.5, fill: RED }, g);
  }
}

export const rooms: ChartDefinition<RoomsSpec> = {
  draw,
  describe: (s) =>
    (s.rooms ?? []).map((r) => `${r.name} taken ${pct(taken(s, r.name))} of the day`).join(', ') || 'No room',
  table: (s) => [
    ['Room', 'From', 'To', 'Title', 'People'],
    ...booked(s).map((b): Cell[] => [b.room, clock(b.a), clock(b.b), b.title ?? '', b.people ?? null]),
  ],
};
