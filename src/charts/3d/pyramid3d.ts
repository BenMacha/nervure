import { clickable, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Funnel3DSpec, Pyramid3DSpec } from '../../specs/3d.ts';
import { grow, percent } from '../shared.ts';
import { camera, circle, clamp, line, mark, paint, prism, rect, turnable, viewOf, type Face } from './space.ts';

type Spec = Pyramid3DSpec | Funnel3DSpec;
const TALL = 2.2;

/** A layer between z0 and z1, `r0` wide at the bottom and `r1` at the top. */
function layer(round: boolean, r0: number, r1: number, z0: number, z1: number): Face[] {
  const base = round ? circle(0, 0, Math.max(1e-4, r0), 32) : rect(-r0, -r0, r0, r0);
  return prism(base, z0, z1, r1 / Math.max(1e-4, r0));
}

function draw(c: Ctx, s: Spec): void {
  const data = (s.data ?? []).filter((d) => d.value > 0).map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  const n = data.length;
  if (!n) {
    text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const funnel = s.type === 'funnel3d';
  const round = s.shape ? s.shape === 'round' : funnel;
  const total = data.reduce((t, d) => t + d.value, 0);
  const most = Math.max(...data.map((d) => d.value));
  const gap = clamp(s.gap ?? 0.02, 0, 0.2) * TALL;
  const F = c.theme.font;
  const named = c.w >= 260 && c.h >= 120;
  const said = (d: { name: string; value: number; label?: string }) => `${d.name}  ${d.label ?? c.fmt(d.value)}`;
  const room = named ? Math.min(c.w * 0.45, 30 + Math.max(...data.map((d) => textWidth(said(d), 11, F)))) : 0;
  const v = viewOf(c, s, funnel ? 0 : 30, funnel ? 12 : 16, 0, 60);
  const small = c.w < 150 || c.h < 90;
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
    funnel || round ? 1 : Math.SQRT2,
  );
  // layers from the top; a pyramid narrows as it rises, a funnel as it falls
  const heights =
    !funnel && s.sizing !== 'equal' ? data.map((d) => (d.value / total) * TALL) : data.map(() => TALL / n);
  const width = (z: number) => Math.max(0, 1 - z / TALL);
  const radius = (i: number) => (funnel ? 0.12 + 0.88 * (data[Math.min(i, n - 1)].value / most) : 0);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const labels: { y: number; x: number; text: string }[] = [];
  let top = TALL;
  const layers = data.map((d, i) => {
    const z1 = top;
    const z0 = top - heights[i];
    top = z0;
    return { d, i, z0: z0 + (i < n - 1 ? gap / 2 : 0), z1: z1 - (i > 0 ? gap / 2 : 0) };
  });
  // the lowest layer first: the eye is above, upper layers cover lower ones
  for (const { d, i, z0, z1 } of [...layers].reverse()) {
    const [lo, hi] = [Math.min(z0, z1), Math.max(z0, z1)];
    const [r0, r1] = funnel ? [i === n - 1 ? radius(i) * 0.82 : radius(i + 1), radius(i)] : [width(lo), width(hi)];
    const one = svgEl('g', { 'data-series': d.name }, g);
    paint(cam, layer(round, r0, r1, lo, hi), d.color, one);
    const mid = (lo + hi) / 2;
    const [tx, ty] = cam.at(0, 0, mid);
    const rows = [
      { color: d.color, name: '', value: d.label ?? c.fmt(d.value) },
      { name: '', value: funnel ? `${percent(c, d.value, data[0].value)} of the first` : percent(c, d.value, total) },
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
    const [bx, by] = cam.at(0, 0, 0);
    grow(c, one, bx, by, 'Y', (n - 1 - i) * 90, 600);
    if (named) {
      // the right edge of the layer at mid height, whatever the view
      const rm = (r0 + r1) / 2;
      const edge = (round ? circle(0, 0, rm, 32) : rect(-rm, -rm, rm, rm)).map(([x, y]) => cam.at(x, y, mid));
      const right = edge.reduce((b, p) => (p[0] > b[0] ? p : b), edge[0]);
      labels.push({ x: right[0], y: right[1], text: said(d) });
    }
  }
  if (!labels.length) return;
  const lines = svgEl('g', { 'data-part': 'labels' }, c.svg);
  const at = c.w - room + 14;
  let last = -Infinity;
  labels
    .sort((a, b) => a.y - b.y)
    .forEach((l) => {
      const y = (last = Math.max(l.y, last + 15));
      svgEl(
        'path',
        {
          d: line([
            [l.x + 3, l.y],
            [at - 6, y],
            [at, y],
          ]),
          fill: 'none',
          stroke: c.theme.muted,
        },
        lines,
      );
      text(c, at + 4, y + 4, fit(l.text, room - 20, 11, F), lines, { size: 11 });
    });
}

const definition = (kind: string, funnel: boolean): ChartDefinition<Spec> => ({
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, funnel ? 0 : 30, funnel ? 12 : 16, 0, 60), 0, 60);
  },
  describe: (s) => `${kind}, ${(s.data ?? []).length} layers`,
  table: (s) => [['', 'Value'], ...(s.data ?? []).map((d) => [d.name, d.value])],
});
export const pyramid3d = definition('3D pyramid', false) as ChartDefinition<Pyramid3DSpec>;
export const funnel3d = definition('3D funnel', true) as ChartDefinition<Funnel3DSpec>;
