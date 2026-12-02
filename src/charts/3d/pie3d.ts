import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Donut3DSpec, Pie3DSpec } from '../../specs/3d.ts';
import { grow, percent } from '../shared.ts';
import { camera, line, mark, middle, outline, shade, turnable, viewOf, type Face, type Vec, roomy } from './space.ts';

type Spec = Pie3DSpec | Donut3DSpec;
/** Largest angle of a piece of wall: small pieces are put in order one by one. */
const STEP = Math.PI / 18;

function draw(c: Ctx, s: Spec): void {
  const kept = (s.data ?? []).filter((d) => d.value > 0);
  const all = kept.map((d, i) => ({ ...d, color: c.color(d.name, d.color, i), at: i }));
  const data = all.filter((d) => !c.hidden.has(d.name));
  const total = data.reduce((t, d) => t + d.value, 0);
  const F = c.theme.font;
  const pct = (v: number) => percent(c, v, total);
  const said = (d: { name: string; value: number }) => `${d.name} ${pct(d.value)}`;
  const wide = (s.labels ?? true) && c.w >= 420 && !s.legend;
  const bottom =
    s.legend !== false && roomy(c) && (s.legend || !wide)
      ? legend(
          c,
          all.map((d) => ({ name: d.name, color: d.color, value: c.hidden.has(d.name) ? undefined : pct(d.value) })),
          true,
        )
      : 0;
  const room = wide ? Math.min(150, 34 + Math.max(0, ...data.map((d) => textWidth(said(d), 11, F)))) : 6;
  const h = Math.max(1, c.h - bottom);
  if (!total) {
    text(c, c.w / 2, h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const hole = s.type === 'donut3d' ? Math.max(0, Math.min(0.9, s.hole ?? 0.55)) : 0;
  const depth = Math.max(0.02, Math.min(1, s.depth ?? 0.18));
  const out = new Set((s.explode ?? []).map(String));
  const pulled = (d: { name: string; at: number }) => out.has(d.name) || out.has(String(d.at));
  const push = data.some(pulled) ? 0.12 : 0;
  const v = viewOf(c, s, 0, 40, 12, 90);
  const R = 1 + push;
  const cam = camera(
    v,
    [-R, R, -R, R, 0, depth],
    { x: room, y: wide ? 16 : 6, w: Math.max(1, c.w - 2 * room), h: Math.max(1, h - (wide ? 32 : 12)) },
    true,
    R,
  );
  const [cx, cy] = cam.at(0, 0, depth);
  c.area = { x: cx - cam.k, y: cy - cam.k, width: 2 * cam.k, height: 2 * cam.k };
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  // Slices turn clockwise from the far side; angles from +y towards +x.
  const P = (a: number, r: number, z: number, o: [number, number]): Vec => [
    o[0] + r * Math.sin(a),
    o[1] + r * Math.cos(a),
    z,
  ];
  interface Slice {
    d: (typeof data)[number];
    a: number;
    b: number;
    o: [number, number];
    walls: { f: Face; deep: number }[];
  }
  const slices: Slice[] = [];
  let a = 0;
  data.forEach((d, i) => {
    const b = a + (d.value / total) * Math.PI * 2;
    const m = (a + b) / 2;
    const o: [number, number] = pulled(d) ? [push * Math.sin(m), push * Math.cos(m)] : [0, 0];
    const walls: Slice['walls'] = [];
    const wall = (pts: Vec[], n: Vec) => {
      const [x, y, z] = middle(pts);
      walls.push({ f: { pts, n }, deep: cam.depth(x, y, z) });
    };
    const n = Math.max(1, Math.ceil((b - a) / STEP));
    for (let k = 0; k < n; k++) {
      const [p, q] = [a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n];
      const mid = (p + q) / 2;
      wall([P(p, 1, 0, o), P(q, 1, 0, o), P(q, 1, depth, o), P(p, 1, depth, o)], [Math.sin(mid), Math.cos(mid), 0]);
      if (hole)
        wall(
          [P(q, hole, 0, o), P(p, hole, 0, o), P(p, hole, depth, o), P(q, hole, depth, o)],
          [-Math.sin(mid), -Math.cos(mid), 0],
        );
    }
    // the cut faces show only beside a slice pulled out
    const prev = data[(i - 1 + data.length) % data.length];
    const next = data[(i + 1) % data.length];
    if (data.length > 1 && (pulled(d) || pulled(prev)))
      wall([P(a, hole, 0, o), P(a, 1, 0, o), P(a, 1, depth, o), P(a, hole, depth, o)], [-Math.cos(a), Math.sin(a), 0]);
    if (data.length > 1 && (pulled(d) || pulled(next)))
      wall([P(b, 1, 0, o), P(b, hole, 0, o), P(b, hole, depth, o), P(b, 1, depth, o)], [Math.cos(b), -Math.sin(b), 0]);
    slices.push({ d, a, b, o, walls });
    a = b;
  });
  // walls from the farthest to the nearest, then the tops, which nothing below them can hide
  const pieces = slices
    .flatMap((sl) => sl.walls.map((w) => ({ ...w, sl })))
    .filter((w) => cam.facing(w.f.n))
    .sort((x, y) => x.deep - y.deep);
  const shapes = new Map<Slice, SVGPathElement[]>(slices.map((sl) => [sl, []]));
  for (const w of pieces) {
    const fill = shade(w.sl.d.color, cam.tone(w.f.n));
    shapes.get(w.sl)!.push(
      svgEl(
        'path',
        {
          d: outline(w.f.pts.map((p) => cam.at(...p))),
          fill,
          stroke: fill,
          'stroke-width': 0.6,
          'stroke-linejoin': 'round',
          'data-series': w.sl.d.name,
        },
        g,
      ),
    );
  }
  const labels: { y: number; x: number; right: boolean; text: string; color: string }[] = [];
  slices.forEach((sl, i) => {
    const { d, o } = sl;
    const steps = Math.max(2, Math.ceil((sl.b - sl.a) / (STEP / 2)));
    const arc = (r: number) =>
      Array.from({ length: steps + 1 }, (_, k) => cam.at(...P(sl.a + ((sl.b - sl.a) * k) / steps, r, depth, o)));
    const rim = arc(1);
    const inner = hole ? arc(hole).reverse() : [cam.at(...P(0, 0, depth, o))];
    const top = svgEl(
      'path',
      {
        d: outline(sl.b - sl.a >= Math.PI * 2 - 1e-9 && !hole ? rim : [...rim, ...inner]),
        fill: shade(d.color, cam.tone([0, 0, 1])),
        stroke: c.theme.halo,
        'stroke-width': data.length > 1 ? 1 : 0,
        'stroke-linejoin': 'round',
        'data-series': d.name,
      },
      g,
    );
    if (hole && sl.b - sl.a >= Math.PI * 2 - 1e-9) {
      top.setAttribute('d', `${outline(rim)}${outline(arc(hole))}`);
      top.setAttribute('fill-rule', 'evenodd');
    }
    const m = (sl.a + sl.b) / 2;
    const [tx, ty] = cam.at(...P(m, hole ? (1 + hole) / 2 : 0.62, depth, o));
    const rows = [
      { color: d.color, name: '', value: d.label ?? c.fmt(d.value) },
      { name: '', value: pct(d.value) },
    ];
    mark(
      c,
      top,
      { label: d.name, value: d.value, index: i, color: d.color, item: d, title: d.name, rows, x: tx, y: ty },
      0,
      shapes.get(sl),
    );
    if (s.onItemClick && d.id !== undefined) clickable(top, d.name, () => s.onItemClick!(d.id!));
    if (wide && d.value / total >= 0.015) {
      // on the near half, the line starts on the wall; on the far half, on the rim of the top
      const near = cam.depth(...P(m, 1, 0, [0, 0])) > cam.depth(0, 0, 0);
      const [ex, ey] = cam.at(...P(m, 1, depth * (near ? 0.5 : 1), o));
      labels.push({ x: ex, y: ey, right: ex >= cx, text: said(d), color: d.color });
    }
  });
  grow(c, g, cx, cy, '', 0, 700);
  if (!labels.length) return;
  // labels in two columns, pushed apart so that none covers another
  const lines = svgEl('g', { 'data-part': 'labels' }, c.svg);
  for (const right of [true, false]) {
    const side = labels.filter((l) => l.right === right).sort((p, q) => p.y - q.y);
    let last = -Infinity;
    const ys = side.map((l) => (last = Math.max(l.y, last + 14)));
    const over = Math.max(0, (ys.at(-1) ?? 0) - (h - 8));
    side.forEach((l, k) => {
      const y = Math.max(8, ys[k] - over);
      const x = right ? c.w - room + 12 : room - 12;
      svgEl(
        'path',
        {
          d: line([
            [l.x, l.y],
            [x + (right ? -6 : 6), y],
            [x, y],
          ]),
          fill: 'none',
          stroke: c.theme.muted,
        },
        lines,
      );
      svgEl('circle', { cx: l.x, cy: l.y, r: 2, fill: c.theme.muted }, lines);
      text(c, x + (right ? 4 : -4), y + 4, fit(l.text, room - 20, 11, F), lines, {
        anchor: right ? 'start' : 'end',
        size: 11,
      });
    });
  }
}

const definition = (kind: string): ChartDefinition<Spec> => ({
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 0, 40, 12, 90), 12, 90);
  },
  describe: (s) => `${kind}, ${(s.data ?? []).length} slices`,
  table: (s) => [['', 'Value'], ...(s.data ?? []).map((d) => [d.name, d.value])],
});
export const pie3d = definition('3D pie') as ChartDefinition<Pie3DSpec>;
export const donut3d = definition('3D donut') as ChartDefinition<Donut3DSpec>;
