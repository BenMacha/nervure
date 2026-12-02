import { clickable, isNum, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Building3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import {
  camera,
  faint,
  clamp,
  mark,
  nothing,
  paint,
  prism,
  ramp,
  rect,
  shade,
  sideLabels,
  turnable,
  viewOf,
  type Face,
  type Vec,
} from './space.ts';

const SLAB = 0.07;
const view = (c: Ctx, s: Building3DSpec) => viewOf(c, s, 35, 22, 5, 80);

/** Windows of the walls of a floor that turn to the eye, a little out of the wall. */
function windows(W: number, D: number, z0: number, z1: number, across: number): Face[] {
  if (across <= 0) return [];
  const out: Face[] = [];
  const [lo, hi] = [z0 + (z1 - z0) * 0.28, z0 + (z1 - z0) * 0.82];
  const e = 0.004;
  const wall = (count: number, len: number, at: (u: number, z: number) => Vec, n: Vec) => {
    const step = len / count;
    for (let j = 0; j < count; j++) {
      const [u0, u1] = [(j + 0.22) * step, (j + 0.78) * step];
      out.push({ pts: [at(u0, lo), at(u1, lo), at(u1, hi), at(u0, hi)], n });
    }
  };
  const side = Math.max(1, Math.round((across * D) / W));
  wall(across, W, (u, z) => [u, -e, z], [0, -1, 0]);
  wall(across, W, (u, z) => [W - u, D + e, z], [0, 1, 0]);
  wall(side, D, (u, z) => [W + e, u, z], [1, 0, 0]);
  wall(side, D, (u, z) => [-e, D - u, z], [-1, 0, 0]);
  return out;
}

function draw(c: Ctx, s: Building3DSpec): void {
  const data = (s.data ?? []).map((d, i) => ({ ...d, i }));
  const n = data.length;
  if (!n) {
    nothing(c);
    return;
  }
  const values = data.map((d) => d.value).filter(isNum);
  const lo = s.min ?? Math.min(...values, Infinity);
  const hi = s.max ?? Math.max(...values, -Infinity);
  const p = c.theme.palette[0] ?? '#30466b';
  const colors = s.colors?.length ? s.colors : [faint(c, p), p];
  const colorOf = (d: (typeof data)[number]) =>
    d.color ?? (isNum(d.value) ? ramp(colors, hi > lo ? (d.value - lo) / (hi - lo) : 1) : c.theme.grid);
  const [W, D] = (s.footprint ?? [4, 2.6]).map((v) => clamp(Number.isFinite(v) ? v : 3, 0.5, 40));
  const across = clamp(Math.round(s.windows ?? 6), 0, 40);
  const F = c.theme.font;
  const said = (d: (typeof data)[number]) => `${d.name}  ${d.label ?? (isNum(d.value) ? c.fmt(d.value) : '–')}`;
  const named = c.w >= 260 && c.h >= 120;
  const room = named ? Math.min(c.w * 0.42, 30 + Math.max(...data.map((d) => textWidth(said(d), 11, F)))) : 0;
  const small = c.w < 150 || c.h < 90;
  const v = view(c, s);
  const H = n + 0.45;
  const cam = camera(
    v,
    [-0.3, W + 0.3, -0.3, D + 0.3, -0.04, H],
    {
      x: 6,
      y: small ? 4 : s.rotate ? 32 : 10,
      w: Math.max(1, c.w - room - 12),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 42 : 20)),
    },
    !!s.rotate,
  );
  const concrete = shade(c.theme.muted, 0.35);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  // the ground, a little larger than the building
  paint(cam, prism(rect(-0.3, -0.3, W + 0.3, D + 0.3), -0.04, 0), c.theme.grid, g);
  const labels: { x: number; y: number; text: string }[] = [];
  const fits = Math.max(1, Math.floor((c.h - 16) / 15));
  const every = Math.ceil(n / fits);
  // from the ground up: the eye is above, upper floors cover the lower ones
  for (const d of data) {
    const z0 = d.i;
    const z1 = d.i + 1;
    const color = colorOf(d);
    const one = svgEl('g', { 'data-series': d.name }, g);
    paint(cam, prism(rect(-0.03, -0.03, W + 0.03, D + 0.03), z0, z0 + SLAB), concrete, one);
    paint(cam, prism(rect(0, 0, W, D), z0 + SLAB, z1), color, one);
    if (!small) paint(cam, windows(W, D, z0 + SLAB, z1, across), shade(color, -0.42), one, { 'stroke-width': 0.3 });
    const [tx, ty] = cam.at(W / 2, D / 2, z0 + 0.55);
    const rows = [{ color, name: '', value: d.label ?? (isNum(d.value) ? c.fmt(d.value) : '–') }];
    mark(c, one, {
      label: d.name,
      value: isNum(d.value) ? d.value : undefined,
      index: d.i,
      color,
      item: d,
      title: d.name,
      rows,
      x: tx,
      y: ty,
    });
    if (s.onItemClick && d.id !== undefined) clickable(one, d.name, () => s.onItemClick!(d.id!));
    appear(c, one, d.i * 60, 300);
    if (named && (d.i % every === 0 || d.i === n - 1)) {
      // the rightmost corner of the floor at mid height, whatever the view
      const corners = rect(0, 0, W, D).map(([x, y]) => cam.at(x, y, z0 + 0.55));
      const right = corners.reduce((b, q) => (q[0] > b[0] ? q : b), corners[0]);
      labels.push({ x: right[0], y: right[1], text: said(d) });
    }
  }
  // the roof: a low wall around it and the room of the lift
  const roof = svgEl('g', { 'data-part': 'roof' }, g);
  paint(cam, prism(rect(-0.03, -0.03, W + 0.03, D + 0.03), n, n + 0.12), concrete, roof);
  const [rw, rd] = [Math.min(W * 0.3, 1.2), Math.min(D * 0.4, 1)];
  paint(cam, prism(rect(W * 0.6, D * 0.3, W * 0.6 + rw, D * 0.3 + rd), n + 0.12, H), concrete, roof);
  appear(c, roof, n * 60, 300);
  sideLabels(c, labels, c.w - room + 14, room);
}

export const building3d: ChartDefinition<Building3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 5, 80);
  },
  describe: (s) => `3D building, ${(s.data ?? []).length} floors`,
  table: (s) => [['', 'Value'], ...(s.data ?? []).map((d) => [d.name, d.value])],
};
