import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Gauge3DSpec } from '../../specs/3d.ts';
import { appear, counted } from '../shared.ts';
import { solids } from './kit.ts';
import { camera, circle, clamp, line, mark, paint, prism, shade, turnable, viewOf, type Face } from './space.ts';

/** The ring turns over three quarters of a circle, open towards the eye. */
const SWEEP = (135 * Math.PI) / 180;
const P = (a: number, r: number): [number, number] => [r * Math.sin(a), r * Math.cos(a)];
const STEP = Math.PI / 24;
/** The corners of a polygon of the floor, turned anticlockwise as `prism` wants them. */
const ccw = (pts: [number, number][]): [number, number][] =>
  pts.reduce((t, [x, y], i) => t + x * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y, 0) < 0
    ? pts.reverse()
    : pts;

/** A piece of a ring between two angles, as a solid. */
function arc(a: number, b: number, r0: number, r1: number, z0: number, z1: number): Face[][] {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / STEP));
  return Array.from({ length: n }, (_, k) => {
    const [p, q] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n];
    return prism(ccw([P(p, r1), P(p, r0), P(q, r0), P(q, r1)]), z0, z1);
  });
}

function draw(c: Ctx, s: Gauge3DSpec): void {
  const min = isNum(s.min) ? s.min : 0;
  const max = isNum(s.max) && s.max > min ? s.max : min + 100;
  const value = isNum(s.value) ? s.value : min;
  const angle = (v: number) => -SWEEP + clamp((v - min) / (max - min), 0, 1) * 2 * SWEEP;
  const color = c.color(s.name ?? 'Value', s.color, 0);
  const unit = s.unit ?? '';
  const v = viewOf(c, s, 0, 55, 15, 90);
  const small = c.w < 150 || c.h < 90;
  const cam = camera(
    v,
    [-1.12, 1.12, -1.12, 1.12, 0, 0.4],
    {
      x: 6,
      y: small ? 4 : s.rotate ? 30 : 8,
      w: Math.max(1, c.w - 12),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 38 : 16)),
    },
    true,
    1.12,
  );
  const body = svgEl('g', { 'data-part': 'axes' }, c.svg);
  // the body and its bevel
  paint(cam, prism(circle(0, 0, 1.12, 56), 0, 0.08), c.theme.grid, body);
  paint(cam, prism(circle(0, 0, 1.12, 56), 0.08, 0.16, 0.9), c.theme.grid, body);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const keyOf = (f: Face[]) => {
    const [x, y] = f.reduce(([a, b], q) => [a + q.pts[0][0], b + q.pts[0][1]], [0, 0]);
    return cam.depth(x / f.length, y / f.length, 0);
  };
  // the track, in the colours of the bands
  const track = svgEl('g', {}, g);
  const pale = shade(c.theme.muted, c.theme.surface === '#ffffff' ? 0.45 : -0.2);
  let from = min;
  const bands = (s.bands ?? []).filter((b) => isNum(b.to));
  const parts: { a: number; b: number; color: string }[] = [];
  for (const b of bands) {
    if (b.to <= from) continue;
    parts.push({ a: angle(from), b: angle(b.to), color: b.color ?? pale });
    from = b.to;
  }
  if (from < max) parts.push({ a: angle(from), b: SWEEP, color: pale });
  solids(
    cam,
    parts.flatMap((p) =>
      arc(p.a, p.b, 0.64, 0.92, 0.16, 0.2).map((faces) => ({
        faces,
        color: p.color,
        key: keyOf(faces),
        parent: track,
      })),
    ),
  );
  // the value, raised on the track
  const lit = svgEl('g', { 'data-series': s.name ?? 'Value' }, g);
  if (value > min)
    solids(
      cam,
      arc(-SWEEP, angle(value), 0.67, 0.89, 0.2, 0.27).map((faces) => ({
        faces,
        color,
        key: keyOf(faces),
        parent: lit,
      })),
    );
  // ticks and their values inside the ring
  const scale = svgEl('g', { 'data-part': 'ticks' }, c.svg);
  g.before(scale);
  const domain = niceDomain([min, max], { min, max, count: c.w < 260 ? 3 : 5 });
  for (const t of domain.ticks) {
    if (t < min || t > max) continue;
    const a = angle(t);
    svgEl('path', { d: line([cam.at(...P(a, 0.93), 0.16), cam.at(...P(a, 1.0), 0.16)]), stroke: c.theme.muted }, scale);
    if (!small) {
      const [px, py] = cam.at(...P(a, 0.5), 0.16);
      text(c, px, py + 4, c.fmt(t), scale, { anchor: 'middle', size: 10, fill: c.theme.muted });
    }
  }
  if (isNum(s.target)) {
    const a = angle(s.target);
    const tg = svgEl('g', { 'data-part': 'target' }, g);
    paint(
      cam,
      prism(ccw([P(a - 0.012, 0.97), P(a - 0.012, 0.62), P(a + 0.012, 0.62), P(a + 0.012, 0.97)]), 0.16, 0.3),
      c.theme.strong,
      tg,
    );
    const [tx, ty] = cam.at(...P(a, 0.97), 0.31);
    mark(
      c,
      tg,
      {
        label: 'Target',
        value: s.target,
        index: 1,
        color: c.theme.strong,
        title: 'Target',
        rows: [{ name: '', value: `${c.fmt(s.target)}${unit}` }],
        x: tx,
        y: ty,
      },
      1,
    );
  }
  // the needle and its hub
  const a = angle(value);
  const needle = svgEl('g', { 'data-part': 'needle' }, g);
  const side = a + Math.PI / 2;
  paint(
    cam,
    prism(ccw([P(a, 0.86), P(side, 0.045), P(a + Math.PI, 0.16), P(side + Math.PI, 0.045)]), 0.3, 0.34),
    c.theme.strong,
    needle,
  );
  paint(cam, prism(circle(0, 0, 0.085, 20), 0.16, 0.4), c.theme.strong, needle);
  appear(c, needle, 300, 500);
  appear(c, lit, 0, 700);
  const [nx, ny] = cam.at(...P(a, 0.8), 0.27);
  mark(
    c,
    lit,
    {
      label: s.name ?? 'Value',
      value,
      index: 0,
      color,
      title: s.name ?? 'Value',
      rows: [
        { color, name: '', value: `${c.fmt(value)}${unit}` },
        { name: '', value: `${c.fmt(min)} – ${c.fmt(max)}${unit}` },
      ],
      x: nx,
      y: ny,
    },
    0,
    [needle],
  );
  // the figure, in the open side of the ring
  const [fx, fy] = cam.at(...P(Math.PI, 0.62), 0.16);
  const size = clamp(cam.k * 0.26, 10, 34);
  const fig = text(c, fx, fy + size * 0.35, '', c.svg, { anchor: 'middle', size, weight: 700, fill: c.theme.strong });
  counted(c, fig, value, unit, min);
  if (s.name && !small)
    text(c, fx, fy + size * 0.35 + 15, fit(s.name, cam.k * 1.6, 11, c.theme.font), c.svg, {
      anchor: 'middle',
      size: 11,
      fill: c.theme.muted,
    });
}

export const gauge3d: ChartDefinition<Gauge3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 0, 55, 15, 90), 15, 90);
  },
  describe: (s) => `3D gauge, ${s.value ?? 0} of ${s.max ?? 100}`,
  table: (s) => [
    ['', 'Value'],
    [s.name ?? 'Value', s.value],
    ['Min', s.min ?? 0],
    ['Max', s.max ?? 100],
    ...(isNum(s.target) ? [['Target', s.target]] : []),
  ],
};
