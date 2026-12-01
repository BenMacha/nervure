import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { ParkingSpace, ParkingSpec } from '../../specs/places.ts';
import { appear, series, tips } from '../shared.ts';
import { AMBER, BLUE, GREEN, icon } from './kit.ts';

const CARS = ['#5b6b80', '#8a96a3', '#b04a4a', '#3d5a80', '#c9a227', '#6d6d6d', '#2f6f62', '#d9d9d9'];
const KIND: Record<string, [string, string]> = {
  ev: ['Charging', '#2a9d8f'],
  accessible: ['Accessible', BLUE],
  reserved: ['Reserved', AMBER],
};
const kindOf = (x: ParkingSpace) => (x.kind && x.kind in KIND ? x.kind : undefined);
const stateOf = (x: ParkingSpace) => {
  const k = kindOf(x);
  return x.taken ? 'Taken' : k ? KIND[k][0] : 'Free';
};
const spaces = (s: ParkingSpec) =>
  (s.rows ?? []).flatMap((r, i) =>
    (r.spaces ?? []).flatMap((x, j) =>
      x ? [{ ...x, row: i, col: j, id: x.id ?? `${r.name}${j + 1}`, kind: kindOf(x) }] : [],
    ),
  );

function draw(c: Ctx, s: ParkingSpec): void {
  const rows = s.rows ?? [];
  const cols = Math.max(0, ...rows.map((r) => (r.spaces ?? []).length));
  if (!rows.length || !cols) return;
  const all = spaces(s);
  const free = all.filter((x) => !x.taken).length;
  const states = ['Free', 'Taken', ...Object.values(KIND).map((k) => k[0])].filter((k) =>
    all.some((x) => stateOf(x) === k),
  );
  const colorOf = (k: string) =>
    k === 'Free' ? GREEN : k === 'Taken' ? c.theme.muted : (Object.values(KIND).find((x) => x[0] === k)?.[1] ?? GREEN);
  const bottom = legend(
    c,
    states.map((k) => ({ name: k, color: colorOf(k), value: String(all.filter((x) => stateOf(x) === k).length) })),
  );
  const head = 26;
  text(c, 4, 18, `${free} free of ${all.length}`, c.svg, { size: 15, weight: 700, fill: c.theme.strong });
  const n = rows.length;
  const lanes = rows.filter((_, i) => i % 2 === 0 && i + 1 < n).length;
  const L = 22;
  const H = Math.max(10, c.h - bottom - head - 4);
  const sw = Math.max(3, Math.min((c.w - L - 6) / cols, H / (n * 1.9 + lanes * 1.5), 44));
  const sd = sw * 1.9;
  const lane = sw * 1.5;
  const x0 = L + (c.w - L - 6 - sw * cols) / 2;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  let y = head;
  const tops: number[] = [];
  rows.forEach((_, i) => {
    tops.push(y);
    y += sd;
    if (i % 2 === 0 && i + 1 < n) y += lane;
  });
  svgEl(
    'rect',
    {
      x: x0 - 4,
      y: head - 4,
      width: sw * cols + 8,
      height: Math.max(0, y - head + 8),
      rx: 4,
      fill: c.theme.grid,
      'fill-opacity': 0.55,
    },
    back,
  );
  rows.forEach((r, i) => {
    const top = tops[i];
    const open = i % 2 === 0 ? 'down' : 'up';
    if (open === 'down' && i + 1 < n) {
      const m = top + sd + lane / 2;
      svgEl(
        'path',
        { d: `M${x0} ${m}H${x0 + sw * cols}`, stroke: c.theme.muted, 'stroke-dasharray': '6 6', 'stroke-opacity': 0.6 },
        back,
      );
      for (let k = 1; k < 4 && sw > 8; k++) {
        const ax = x0 + (sw * cols * k) / 4;
        svgEl(
          'path',
          { d: `M${ax - 4} ${m - 4}l5 4l-5 4`, fill: 'none', stroke: c.theme.muted, 'stroke-width': 1.5 },
          back,
        );
      }
    }
    if (sw > 9) text(c, x0 - 8, top + sd / 2 + 4, fit(r.name, L, 11, c.theme.font), back, { anchor: 'end', size: 11 });
    // The lines of the bays, open on the lane.
    const far = open === 'down' ? top : top + sd;
    let d = `M${x0} ${far}H${x0 + sw * cols}`;
    for (let j = 0; j <= cols; j++) d += `M${x0 + j * sw} ${top}V${top + sd}`;
    svgEl('path', { d, stroke: c.theme.surface, 'stroke-width': Math.max(1, sw * 0.06) }, back);
    (r.spaces ?? []).forEach((x, j) => {
      const bx = x0 + j * sw;
      if (!x) {
        const p = sw * 0.3;
        svgEl(
          'rect',
          {
            x: bx + p,
            y: (open === 'down' ? top : top + sd - sw * 0.4) + p * 0.3,
            width: sw - p * 2,
            height: sw * 0.4 - p * 0.3,
            fill: c.theme.muted,
          },
          back,
        );
        return;
      }
      const id = x.id ?? `${r.name}${j + 1}`;
      const kind = kindOf(x);
      const state = stateOf(x);
      const color = colorOf(state);
      const e = svgEl('g', { 'data-series': state, 'data-space': id }, g);
      svgEl(
        'rect',
        {
          x: bx + 1,
          y: top + 1,
          width: sw - 2,
          height: sd - 2,
          fill: x.taken ? 'transparent' : color,
          'fill-opacity': x.taken ? 0 : 0.2,
        },
        e,
      );
      if (x.taken) {
        const cw = sw * 0.68;
        const cl = sd * 0.8;
        const cx = bx + (sw - cw) / 2;
        const cy = top + (sd - cl) / 2;
        const paint = CARS[(i * 7 + j * 3) % CARS.length];
        svgEl('rect', { x: cx, y: cy, width: cw, height: cl, rx: cw * 0.3, fill: paint, stroke: '#00000033' }, e);
        const ws = open === 'down' ? cy + cl * 0.58 : cy + cl * 0.18;
        svgEl(
          'rect',
          {
            x: cx + cw * 0.12,
            y: ws,
            width: cw * 0.76,
            height: cl * 0.22,
            rx: cw * 0.12,
            fill: '#1f2937',
            'fill-opacity': 0.75,
          },
          e,
        );
      } else if (kind === 'reserved' && sw > 10)
        text(c, bx + sw / 2, top + sd / 2 + 5, 'R', e, {
          anchor: 'middle',
          size: Math.min(14, sw * 0.6),
          weight: 700,
          fill: color,
        });
      else if (kind && sw > 10)
        icon(e, kind === 'ev' ? 'bolt' : 'accessible', bx + sw / 2, top + sd / 2, Math.min(sw * 0.7, 20), color);
      else if (kind) svgEl('circle', { cx: bx + sw / 2, cy: top + sd / 2, r: sw * 0.2, fill: color }, e);
      appear(c, e, Math.min(900, i * 120 + j * 25), 300);
      tips(c, e, id, [{ color, name: state, value: kind && x.taken ? KIND[kind][0] : undefined }]);
      if (s.onItemClick && !x.taken) clickable(e, id, () => s.onItemClick?.(id));
    });
  });
}

export const parking: ChartDefinition<ParkingSpec> = {
  draw,
  describe: (s) => {
    const all = spaces(s);
    return `${all.filter((x) => !x.taken).length} free spaces of ${all.length}`;
  },
  table: (s) => [
    ['Space', 'Row', 'State', 'Kind'],
    ...spaces(s).map((x): Cell[] => [x.id, s.rows[x.row].name, x.taken ? 'taken' : 'free', x.kind ?? '']),
  ],
};
