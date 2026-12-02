import { isNum, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Wall3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import {
  camera,
  clamp,
  faint,
  mark,
  nothing,
  paint,
  prism,
  ramp,
  rect,
  turnable,
  viewOf,
  walls,
  type Box,
} from './space.ts';

const DAY = 86400000;
const view = (c: Ctx, s: Wall3DSpec) => viewOf(c, s, 18, 38, 10, 89);
const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function draw(c: Ctx, s: Wall3DSpec): void {
  const start = s.weekStart === 0 ? 0 : 1;
  const days = (s.data ?? [])
    .map((d) => {
      const t = typeof d?.date === 'string' ? Date.parse(`${d.date.slice(0, 10)}T00:00:00Z`) : NaN;
      return { ...d, t };
    })
    .filter((d) => Number.isFinite(d.t))
    .sort((p, q) => p.t - q.t);
  if (!days.length) {
    nothing(c);
    return;
  }
  const first = days[0].t;
  const lead = (new Date(first).getUTCDay() - start + 7) % 7;
  const cells = days.map((d, i) => {
    const k = Math.round((d.t - first) / DAY) + lead;
    return { d, i, week: Math.floor(k / 7), day: k % 7 };
  });
  const weeks = cells[cells.length - 1].week + 1;
  const values = days.map((d) => d.value).filter(isNum);
  const [lo, hi] = [Math.min(0, ...values), Math.max(0, ...values)];
  const H = clamp(weeks * 0.06, 1, 3);
  const p = c.theme.palette[0] ?? '#30466b';
  const colors = s.colors?.length ? s.colors : [faint(c, p), p];
  const height = (v: number | null | undefined) => (isNum(v) && hi > lo ? 0.03 + ((v - lo) / (hi - lo)) * H : 0.03);
  const colorOf = (v: number | null | undefined) =>
    isNum(v) ? ramp(colors, hi > lo ? (v - lo) / (hi - lo) : 1) : c.theme.grid;
  // the first day of the week is the farthest row
  const Y = (day: number) => 6 - day;
  const box: Box = [0, weeks, 0, 7, 0, H];
  const small = c.w < 150 || c.h < 90;
  const v = view(c, s);
  const cam = camera(
    v,
    box,
    {
      x: small ? 4 : 34,
      y: small ? 4 : s.rotate ? 30 : 8,
      w: Math.max(1, c.w - (small ? 8 : 44)),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 56 : 34)),
    },
    !!s.rotate,
  );
  // months along the front edge, three days of the week along the side
  const months: { at: number; label: string }[] = [];
  let last = -1;
  for (const cell of cells) {
    const date = new Date(cell.d.t);
    if (date.getUTCDate() <= 7 && date.getUTCMonth() !== last && cell.day === 0) {
      last = date.getUTCMonth();
      months.push({
        at: cell.week + 0.5,
        label: date.toLocaleDateString(c.locale, { month: 'short', timeZone: 'UTC' }),
      });
    }
  }
  walls(c, cam, box, {
    columns: months,
    rows: [0, 2, 4].map((k) => ({ at: Y(k) + 0.5, label: NAMES[(k + start) % 7] })),
  });
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const shapes = new Map<number, SVGGElement>();
  for (const cell of [...cells].sort(
    (a, b) => cam.depth(a.week + 0.5, Y(a.day) + 0.5, 0) - cam.depth(b.week + 0.5, Y(b.day) + 0.5, 0),
  )) {
    const one = svgEl('g', {}, g);
    const [x0, y0] = [cell.week + 0.1, Y(cell.day) + 0.1];
    paint(cam, prism(rect(x0, y0, x0 + 0.8, y0 + 0.8), 0, height(cell.d.value)), colorOf(cell.d.value), one);
    shapes.set(cell.i, one);
  }
  appear(c, g, 0, 500);
  cells.forEach((cell) => {
    const value = cell.d.value;
    const [tx, ty] = cam.at(cell.week + 0.5, Y(cell.day) + 0.5, height(value));
    const date = new Date(cell.d.t).toLocaleDateString(c.locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
    mark(c, shapes.get(cell.i)!, {
      label: cell.d.date,
      value: isNum(value) ? value : undefined,
      index: cell.i,
      color: colorOf(value),
      item: cell.d,
      title: date,
      rows: [{ color: colorOf(value), name: '', value: isNum(value) ? c.fmt(value) : '–' }],
      x: tx,
      y: ty,
    });
  });
}

export const wall3d: ChartDefinition<Wall3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 10, 89);
  },
  describe: (s) => `3D calendar wall, ${(s.data ?? []).length} days`,
  table: (s) => [['Date', 'Value'], ...(s.data ?? []).map((d) => [d.date, d.value])],
};
