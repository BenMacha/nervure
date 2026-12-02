import { clickable, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Cone3DSpec } from '../../specs/3d.ts';
import { grow, percent } from '../shared.ts';
import { sideLabels } from './kit.ts';
import { camera, circle, clamp, mark, paint, prism, turnable, viewOf } from './space.ts';

const TALL = 2.2;

function draw(c: Ctx, s: Cone3DSpec): void {
  const data = (s.data ?? []).filter((d) => d.value > 0).map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  const n = data.length;
  if (!n) {
    text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const total = data.reduce((t, d) => t + d.value, 0);
  const down = s.apex === 'bottom';
  const gap = clamp(s.gap ?? 0.02, 0, 0.2) * TALL;
  const sizing = s.sizing ?? 'volume';
  // the share of the height from the point of the cone down to the end of each slice
  const said = (d: { name: string; value: number; label?: string }) => `${d.name}  ${d.label ?? c.fmt(d.value)}`;
  const named = c.w >= 260 && c.h >= 120;
  const room = named
    ? Math.min(c.w * 0.45, 30 + Math.max(...data.map((d) => textWidth(said(d), 11, c.theme.font))))
    : 0;
  const small = c.w < 150 || c.h < 90;
  const v = viewOf(c, s, 20, 14, 0, 60);
  const cam = camera(
    v,
    [-1, 1, -1, 1, 0, TALL],
    {
      x: 6,
      y: small ? 4 : s.rotate ? 30 : 10,
      w: Math.max(1, c.w - room - 12),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 40 : 20)),
    },
    true,
    1,
  );
  // slices from the point of the cone; the first item is at the top whichever way the cone points
  const order = down ? [...data].reverse() : data;
  let sum = 0;
  const cuts = [
    0,
    ...order.map((d) => {
      sum += sizing === 'equal' ? 1 : d.value;
      const f = sum / (sizing === 'equal' ? n : total);
      // the volume of a cone grows with the cube of its height
      return sizing === 'volume' ? Math.cbrt(f) : f;
    }),
  ];
  const radius = (t: number) => t; // at a share `t` of the height from the point
  const zOf = (t: number) => (down ? t * TALL : TALL - t * TALL);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const labels: { x: number; y: number; text: string }[] = [];
  const slices = order.map((d, k) => {
    const i = down ? n - 1 - k : k;
    const [t0, t1] = [cuts[k], cuts[k + 1]];
    const za = zOf(t0);
    const zb = zOf(t1);
    const lo = Math.min(za, zb) + (Math.min(za, zb) > 0 ? gap / 2 : 0);
    const hi = Math.max(za, zb) - (Math.max(za, zb) < TALL ? gap / 2 : 0);
    // radius at the bottom and at the top of the slice
    const [r0, r1] = down ? [radius(t0), radius(t1)] : [radius(t1), radius(t0)];
    return { d, i, lo, hi: Math.max(hi, lo + 1e-3), r0, r1 };
  });
  // the eye is above: lower slices first
  for (const sl of [...slices].sort((a, b) => (cam.facing([0, 0, 1]) ? a.lo - b.lo : b.lo - a.lo))) {
    const { d, i, lo, hi, r0, r1 } = sl;
    const one = svgEl('g', { 'data-series': d.name }, g);
    const base = circle(0, 0, Math.max(1e-3, r0), 40);
    paint(cam, prism(base, lo, hi, r1 / Math.max(1e-3, r0), r0 > 1e-3 ? 1 : 0), d.color, one);
    const mid = (lo + hi) / 2;
    const [tx, ty] = cam.at(0, 0, mid);
    const rows = [
      { color: d.color, name: '', value: d.label ?? c.fmt(d.value) },
      { name: '', value: percent(c, d.value, total) },
    ];
    mark(c, one, {
      label: d.name,
      value: d.value,
      index: i,
      color: d.color,
      item: d,
      title: d.name,
      rows,
      x: tx,
      y: ty,
    });
    if (s.onItemClick && d.id !== undefined) clickable(one, d.name, () => s.onItemClick!(d.id!));
    const [bx, by] = cam.at(0, 0, down ? TALL : 0);
    grow(c, one, bx, by, 'Y', i * 90, 600);
    if (named) {
      const edge = circle(0, 0, Math.max(1e-3, (r0 + r1) / 2), 40).map(([x, y]) => cam.at(x, y, mid));
      const right = edge.reduce((b, p) => (p[0] > b[0] ? p : b), edge[0]);
      labels.push({ x: right[0], y: right[1], text: said(d) });
    }
  }
  // the keyboard reads the slices from the top
  for (const list of c.marks) list.sort((a, b) => (a.point?.index ?? 0) - (b.point?.index ?? 0));
  sideLabels(c, labels, room);
}

export const cone3d: ChartDefinition<Cone3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 20, 14, 0, 60), 0, 60);
  },
  describe: (s) => `3D cone, ${(s.data ?? []).length} slices`,
  table: (s) => [['', 'Value'], ...(s.data ?? []).map((d) => [d.name, d.value])],
};
