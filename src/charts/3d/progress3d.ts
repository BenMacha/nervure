import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Progress3DSpec } from '../../specs/3d.ts';
import { grow, percent } from '../shared.ts';
import { camera, clamp, line, mark, nothing, outline, paint, turnable, viewOf, type Face, type Vec } from './space.ts';

const view = (c: Ctx, s: Progress3DSpec) => viewOf(c, s, 10, 36, 5, 89);
const SIDES = 22;
const R = 0.17;
const PITCH = 0.8;
const L = 4;

/** A tube lying along x, from x0 to x1, around the line (y, z). */
function tube(x0: number, x1: number, y: number, z: number, r: number): Face[] {
  const ring = Array.from({ length: SIDES }, (_, i): [number, number] => {
    const a = (i / SIDES) * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)];
  });
  const at = (x: number, [cy, cz]: [number, number]): Vec => [x, y + r * cy, z + r * cz];
  const faces: Face[] = ring.map((p, i) => {
    const q = ring[(i + 1) % SIDES];
    const m = ((i + 0.5) / SIDES) * Math.PI * 2;
    return { pts: [at(x0, p), at(x1, p), at(x1, q), at(x0, q)], n: [0, Math.cos(m), Math.sin(m)] };
  });
  faces.push({ pts: ring.map((p) => at(x0, p)), n: [-1, 0, 0] });
  faces.push({ pts: ring.map((p) => at(x1, p)).reverse(), n: [1, 0, 0] });
  return faces;
}

function draw(c: Ctx, s: Progress3DSpec): void {
  const data = (s.data ?? [])
    .filter((d) => d && Number.isFinite(d.value))
    .map((d, i) => ({ ...d, i, color: c.color(d.name, d.color, i) }));
  const n = data.length;
  if (!n) {
    nothing(c);
    return;
  }
  const common = s.max ?? Math.max(...data.flatMap((d) => [d.value, d.target ?? 0]), 1e-9);
  const full = (d: (typeof data)[number]) => (d.max != null && d.max > 0 ? d.max : common > 0 ? common : 1);
  const said = (d: (typeof data)[number]) => d.label ?? c.fmt(d.value);
  const small = c.w < 150 || c.h < 90;
  const F = c.theme.font;
  const left = small ? 4 : Math.min(c.w * 0.3, 18 + Math.max(...data.map((d) => textWidth(d.name, 11, F))));
  const right = small ? 4 : Math.min(c.w * 0.2, 18 + Math.max(...data.map((d) => textWidth(said(d), 11, F))));
  const D = (n - 1) * PITCH;
  const v = view(c, s);
  const cam = camera(
    v,
    [0, L, -R, D + R, 0, 2 * R],
    {
      x: left,
      y: small ? 4 : s.rotate ? 32 : 10,
      w: Math.max(1, c.w - left - right),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 42 : 20)),
    },
    !!s.rotate,
  );
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const labels = svgEl('g', { 'data-part': 'labels' }, c.svg);
  // the first item is the farthest, at the top
  const rows = data
    .map((d) => ({ d, y: (n - 1 - d.i) * PITCH }))
    .sort((p, q) => cam.depth(L / 2, p.y, R) - cam.depth(L / 2, q.y, R));
  const glass = c.theme.muted;
  const shapes = new Map<number, SVGGElement>();
  for (const { d, y } of rows) {
    const one = svgEl('g', { 'data-series': d.name }, g);
    const share = clamp(d.value / full(d), 0, 1);
    const outer = tube(0, L, y, R, R);
    // the inside of the far wall of the glass, then what it holds, then its near wall
    for (const f of outer)
      if (!cam.facing(f.n))
        svgEl('path', { d: outline(f.pts.map((p) => cam.at(...p))), fill: glass, 'fill-opacity': 0.07 }, one);
    const liquid = svgEl('g', {}, one);
    if (share > 0) paint(cam, tube(0.03, 0.03 + share * (L - 0.06), y, R, R * 0.74), d.color, liquid);
    const [bx, by] = cam.at(0, y, R);
    grow(c, liquid, bx, by, 'X', d.i * 80, 700);
    for (const f of outer)
      if (cam.facing(f.n)) {
        const light = cam.tone(f.n);
        svgEl(
          'path',
          {
            d: outline(f.pts.map((p) => cam.at(...p))),
            fill: light > 0.05 ? c.theme.surface : glass,
            'fill-opacity': light > 0.05 ? 0.28 : 0.1,
          },
          one,
        );
      }
    // the edges of the glass and a gleam along its top
    const rim = (x: number) =>
      Array.from({ length: SIDES + 1 }, (_, i) => {
        const a = (i / SIDES) * Math.PI * 2;
        return cam.at(x, y + R * Math.cos(a), R + R * Math.sin(a));
      });
    svgEl('path', { d: `${line(rim(0))}${line(rim(L))}`, fill: 'none', stroke: glass, 'stroke-opacity': 0.5 }, one);
    const gleam = (x: number) => cam.at(x, y - R * 0.45, R + R * 0.82);
    svgEl(
      'path',
      {
        d: line([gleam(0.12), gleam(L - 0.12)]),
        stroke: '#ffffff',
        'stroke-opacity': 0.55,
        'stroke-width': 1.5,
        'stroke-linecap': 'round',
        fill: 'none',
      },
      one,
    );
    if (d.target != null && Number.isFinite(d.target)) {
      const tx = clamp(d.target / full(d), 0, 1) * (L - 0.06) + 0.03;
      paint(cam, tube(tx - 0.025, tx + 0.025, y, R, R * 1.14), c.theme.strong, one);
    }
    shapes.set(d.i, one);
    if (small) continue;
    // the name at the start of the tube, the value at its end, on the side the eye sees them
    const [sx, sy] = cam.at(0, y, R);
    const [ex, ey] = cam.at(L, y, R);
    const flip = sx > ex;
    text(c, sx + (flip ? 12 : -12), sy + 4, fit(d.name, left - 4, 11, F), labels, {
      anchor: flip ? 'start' : 'end',
      size: 11,
    });
    text(c, ex + (flip ? -12 : 12), ey + 4, said(d), labels, { anchor: flip ? 'end' : 'start', size: 11, weight: 600 });
  }
  data.forEach((d) => {
    const y = (n - 1 - d.i) * PITCH;
    const share = clamp(d.value / full(d), 0, 1);
    const [tx, ty] = cam.at(share * L, y, 2 * R);
    const list = [
      { color: d.color, name: '', value: said(d) },
      { name: '', value: `${percent(c, d.value, full(d))} of ${c.fmt(full(d))}` },
    ];
    if (d.target != null && Number.isFinite(d.target)) list.push({ name: 'Target', value: c.fmt(d.target) });
    mark(c, shapes.get(d.i)!, {
      label: d.name,
      value: d.value,
      index: d.i,
      color: d.color,
      item: d,
      title: d.name,
      rows: list,
      x: tx,
      y: ty,
    });
  });
}

export const progress3d: ChartDefinition<Progress3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 5, 89);
  },
  describe: (s) => `3D progress tubes, ${(s.data ?? []).length} items`,
  table: (s) => [
    ['', 'Value', 'Target', 'Max'],
    ...(s.data ?? []).map((d) => [d.name, d.value, d.target ?? null, d.max ?? s.max ?? null]),
  ],
};
