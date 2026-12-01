import { clickable, inkOn, isNum, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { Departure, DeparturesSpec } from '../../specs/places.ts';
import { series, tips } from '../shared.ts';
import { AMBER, BLUE, GREEN, label } from './kit.ts';

// A board keeps its own night colours, whatever the theme.
const PANEL = '#151a21';
const ROW = '#1d232c';
const INK = '#f5c04a';
const SOFT = '#9aa3ae';
const LATE = '#ff6b6b';

const statusOf = (d: Departure): [string, string] =>
  d.cancelled
    ? ['Cancelled', LATE]
    : d.status
      ? [d.status, GREEN]
      : isNum(d.delay) && d.delay > 0
        ? [`+${Math.round(d.delay)} min`, AMBER]
        : ['On time', GREEN];

function draw(c: Ctx, s: DeparturesSpec): void {
  const F = c.theme.font;
  const W = c.w;
  const H = c.h;
  if (W < 40 || H < 30) return;
  const g = series(c);
  svgEl('rect', { x: 0, y: 0, width: W, height: H, rx: 8, fill: PANEL }, g);
  const head = Math.min(34, Math.max(20, H * 0.12));
  const size = Math.max(9, Math.min(14, W / (W < 420 ? 26 : 34), head * 0.45));
  label(c, 12, head * 0.68, s.board ?? 'Departures', g, { size: size + 2, weight: 700, fill: '#ffffff' });
  if (s.now) label(c, W - 12, head * 0.68, s.now, g, { anchor: 'end', size: size + 2, weight: 700, fill: INK });
  const wide = W >= 420;
  // Columns: time, line, destination, platform, status.
  const tW = size * 3.6;
  const lW = wide ? size * 4 : 0;
  const pW = wide ? size * 4.4 : 0;
  const sW = size * (wide ? 6.4 : 5.4);
  const x = { t: 12, l: 12 + tW, d: 12 + tW + lW, p: W - 12 - sW - pW, s: W - 12 - sW };
  const titles = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const hy = head + size * 1.2;
  const small = { size: size * 0.78, fill: SOFT };
  label(c, x.t, hy, 'Time', titles, small);
  if (wide) label(c, x.l, hy, 'Line', titles, small);
  label(c, x.d, hy, 'Destination', titles, small);
  if (wide) label(c, x.p, hy, 'Platform', titles, small);
  label(c, x.s, hy, 'Status', titles, small);
  const top = hy + size * 0.6;
  const rowH = Math.max(size * 1.9, Math.min(size * 2.6, (H - top - 6) / Math.max(1, s.data.length)));
  const fits = Math.max(0, Math.floor((H - top - 4) / rowH));
  const list = (s.data ?? []).slice(0, fits);
  list.forEach((d, i) => {
    const y = top + i * rowH;
    const [st, color] = statusOf(d);
    const e = svgEl('g', { 'data-series': st }, g);
    svgEl('rect', { x: 6, y: y + 1, width: W - 12, height: rowH - 2, rx: 3, fill: ROW }, e);
    const base = y + rowH / 2 + size * 0.36;
    label(c, x.t, base, d.time, e, { size, weight: 700, fill: d.cancelled ? SOFT : INK });
    if (wide && d.line) {
      const bc = d.color ?? BLUE;
      svgEl('rect', { x: x.l, y: y + rowH * 0.2, width: lW - size * 0.6, height: rowH * 0.6, rx: 3, fill: bc }, e);
      label(c, x.l + (lW - size * 0.6) / 2, base - 1, fit(d.line, lW - size, size * 0.8, F), e, {
        anchor: 'middle',
        size: size * 0.8,
        weight: 700,
        fill: inkOn(bc),
      });
    }
    const dest = label(c, x.d, base, fit(d.destination, x.p - x.d - 8 + (wide ? 0 : pW), size, F), e, {
      size,
      fill: d.cancelled ? SOFT : '#ffffff',
    });
    if (d.cancelled) dest.setAttribute('text-decoration', 'line-through');
    if (wide && d.platform) label(c, x.p + size, base, d.platform, e, { size, weight: 700, fill: INK });
    label(c, x.s, base, fit(st, sW - 4, size * 0.9, F), e, { size: size * 0.9, weight: 700, fill: color });
    if (c.anim) {
      // Each row flips down like the panel of a board.
      e.style.transformOrigin = `0px ${y + rowH / 2}px`;
      c.animate(
        e,
        [
          { transform: 'scaleY(0)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        350,
        i * 90,
      );
    }
    tips(c, e, `${d.time} ${d.destination}`, [
      ...(d.line ? [{ name: 'Line', value: d.line }] : []),
      ...(d.platform ? [{ name: 'Platform', value: d.platform }] : []),
      { color, name: st },
    ]);
    if (s.onItemClick) clickable(e, `${d.time} ${d.destination}`, () => s.onItemClick?.(`${d.time} ${d.destination}`));
  });
  const more = (s.data ?? []).length - list.length;
  if (more > 0 && fits > 0)
    label(c, W - 12, H - 4, `+${more} more`, g, { anchor: 'end', size: size * 0.7, fill: SOFT });
}

export const departures: ChartDefinition<DeparturesSpec> = {
  draw,
  describe: (s) =>
    `${s.board ?? 'Departures'}: ` +
      (s.data ?? []).map((d) => `${d.time} to ${d.destination}, ${statusOf(d)[0]}`).join('; ') || 'no departure',
  table: (s) => [
    ['Time', 'Destination', 'Line', 'Platform', 'Delay', 'Status'],
    ...(s.data ?? []).map((d): Cell[] => [
      d.time,
      d.destination,
      d.line ?? '',
      d.platform ?? '',
      isNum(d.delay) ? d.delay : null,
      statusOf(d)[0],
    ]),
  ],
};
