import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { SeatMapSpec, SeatState } from '../../specs/domain.ts';
import { series, tips } from '../shared.ts';

const STATE: Record<SeatState, string> = {
  free: '#3aa76d',
  taken: '#b8bec6',
  selected: '#111827',
  accessible: '#2f6fd1',
};
/** Every seat with its id, its row and its number. */
export function seatsOf(s: SeatMapSpec) {
  return s.rows.flatMap((r, row) => {
    let number = 0;
    return r.seats.flatMap((seat, column) => {
      if (!seat) return [];
      number++;
      return [{ ...seat, row, column, id: seat.id ?? `${r.name}${number}`, state: seat.state ?? 'free' }];
    });
  });
}

function draw(c: Ctx, s: SeatMapSpec): void {
  const seats = seatsOf(s);
  const rows = s.rows.length;
  const cols = Math.max(0, ...s.rows.map((r) => r.seats.length));
  if (!seats.length || !cols) return;
  const plane = s.layout === 'plane';
  const cats = s.categories ?? [];
  const colorOf = (name?: string) => {
    const i = cats.findIndex((k) => k.name === name);
    return i < 0 ? STATE.free : c.color(cats[i].name, cats[i].color, i);
  };
  const states = (['taken', 'selected', 'accessible'] as const).filter((k) => seats.some((x) => x.state === k));
  const bottom = legend(c, [
    ...cats.map((k) => ({
      name: k.name,
      color: colorOf(k.name),
      value: k.price !== undefined ? c.fmt(k.price) : undefined,
    })),
    ...(cats.length ? [] : [{ name: 'free', color: STATE.free }]),
    ...states.map((k) => ({ name: k, color: k === 'selected' ? c.theme.strong : STATE[k] })),
  ]);
  const head = plane ? 0 : 26;
  const nose = plane ? 0.9 : 0;
  const H = Math.max(10, c.h - bottom - head - 6);
  const label = 18;
  const size = Math.max(3, Math.min((c.w - label * 2 - 8) / (cols + (plane ? 1 : 0)), H / (rows + nose * 2), 34));
  const W = size * cols;
  const x0 = (c.w - W) / 2;
  const y0 = head + (H - size * (rows + nose * 2)) / 2 + size * nose;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  if (plane) {
    // A cabin with its nose and its tail.
    const [l, r, t, b] = [x0 - size * 0.5, x0 + W + size * 0.5, y0 - size * 0.2, y0 + rows * size + size * 0.2];
    svgEl(
      'path',
      {
        d: `M${l} ${t}C${l} ${t - size * nose * 1.3} ${r} ${t - size * nose * 1.3} ${r} ${t}V${b}C${r} ${b + size * nose * 0.9} ${l} ${b + size * nose * 0.9} ${l} ${b}Z`,
        fill: c.theme.grid,
        'fill-opacity': 0.4,
        stroke: c.theme.muted,
        'stroke-width': 1.5,
      },
      back,
    );
  } else {
    // The stage or the screen, in front of the rows.
    svgEl(
      'path',
      {
        d: `M${x0} ${head - 6}Q${c.w / 2} ${head - 22} ${x0 + W} ${head - 6}`,
        fill: 'none',
        stroke: c.theme.muted,
        'stroke-width': 3,
        'stroke-linecap': 'round',
      },
      back,
    );
    text(c, c.w / 2, head - 2, 'Stage', back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  }
  s.rows.forEach((r, i) => {
    if (size < 9) return;
    const y = y0 + (i + 0.5) * size + 4;
    const out = plane ? size * 0.5 + 6 : 6;
    text(c, x0 - out, y, r.name, back, { anchor: 'end', size: Math.min(11, size * 0.6) });
    text(c, x0 + W + out, y, r.name, back, { size: Math.min(11, size * 0.6) });
  });
  const k = size * 0.84;
  seats.forEach((seat, n) => {
    const free = seat.state === 'free';
    const color =
      seat.state === 'taken'
        ? c.theme.grid
        : seat.state === 'selected'
          ? c.theme.strong
          : seat.state === 'accessible'
            ? STATE.accessible
            : colorOf(seat.category);
    // In a theatre, the rows bend a little around the stage: the middle is further from it.
    const bend = plane ? 0 : (0.25 - ((seat.column + 0.5 - cols / 2) / cols) ** 2) * size * 0.8;
    const x = x0 + seat.column * size + (size - k) / 2;
    const y = y0 + seat.row * size + (size - k) / 2 + bend;
    const e = svgEl('g', { 'data-series': seat.category ?? seat.state, 'data-seat': seat.id }, g);
    svgEl('rect', { x, y, width: k, height: k * 0.82, rx: k * 0.22, fill: color }, e);
    svgEl(
      'rect',
      { x: x + k * 0.12, y: y + k * 0.7, width: k * 0.76, height: k * 0.24, rx: k * 0.1, fill: color },
      e,
    ).setAttribute('fill-opacity', '0.6');
    if (seat.state === 'accessible' && k > 9)
      svgEl(
        'circle',
        { cx: x + k / 2, cy: y + k * 0.4, r: k * 0.18, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.5 },
        e,
      );
    if (seat.state === 'selected' && k > 9)
      svgEl(
        'path',
        {
          d: `M${x + k * 0.28} ${y + k * 0.42}l${k * 0.16} ${k * 0.16}l${k * 0.3}-${k * 0.3}`,
          fill: 'none',
          stroke: c.theme.surface,
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
        },
        e,
      );
    if (c.anim) c.animate(e, [{ opacity: 0 }, { opacity: 1 }], 250, Math.min(900, seat.row * 60 + n * 2));
    const cat = cats.find((x) => x.name === seat.category);
    tips(c, e, seat.id, [
      { color, name: seat.state },
      ...(cat
        ? [{ color: colorOf(cat.name), name: cat.name, value: cat.price !== undefined ? c.fmt(cat.price) : '' }]
        : []),
    ]);
    if (s.onSeatClick && (free || seat.state === 'accessible' || seat.state === 'selected'))
      clickable(e, seat.id, () => {
        s.onSeatClick?.(seat.id);
      });
  });
}

export const seatmap: ChartDefinition<SeatMapSpec> = {
  draw,
  describe: (s) => {
    const all = seatsOf(s);
    return `${all.length} seats, ${all.filter((x) => x.state !== 'taken').length} not taken`;
  },
  table: (s) => [
    ['Seat', 'Row', 'State', 'Category', 'Price'],
    ...seatsOf(s).map((x): Cell[] => [
      x.id,
      s.rows[x.row].name,
      x.state,
      x.category ?? '',
      s.categories?.find((k) => k.name === x.category)?.price ?? null,
    ]),
  ],
};
