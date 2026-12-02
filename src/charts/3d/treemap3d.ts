import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { squarify } from '../../core/layout.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Treemap3DSpec } from '../../specs/3d.ts';
import { grow, percent } from '../shared.ts';
import { behind, camera, clamp, mark, nothing, paint, prism, rect, roomy, turnable, viewOf } from './space.ts';

const view = (c: Ctx, s: Treemap3DSpec) => viewOf(c, s, 25, 42, 10, 89);

function draw(c: Ctx, s: Treemap3DSpec): void {
  const all = (s.data ?? [])
    .filter((d) => Number.isFinite(d.value) && d.value > 0)
    .map((d, i) => ({ ...d, i, color: c.color(d.name, d.color, i) }));
  const data = all.filter((d) => !c.hidden.has(d.name));
  const small = c.w < 150 || c.h < 90;
  const bottom =
    s.legend !== false && roomy(c) && s.legend
      ? legend(
          c,
          all.map((d) => ({ name: d.name, color: d.color })),
          true,
        )
      : 0;
  if (!data.length) {
    nothing(c);
    return;
  }
  const total = data.reduce((t, d) => t + d.value, 0);
  const W = 2;
  const D = clamp(((c.h - bottom) / Math.max(1, c.w)) * 2.4, 1, 1.8);
  const sorted = [...data].sort((p, q) => q.value - p.value);
  const tiles = squarify(
    sorted.map((d) => d.value),
    { x: 0, y: 0, w: W, h: D },
  );
  const lift = (d: (typeof data)[number]) => (Number.isFinite(d.height) ? Math.max(0, d.height!) : d.value);
  const tallest = Math.max(...data.map(lift), 1e-9);
  const H = W * clamp(s.height ?? 0.2, 0.02, 1);
  const gap = Math.min(W, D) * 0.012;
  const boxes = sorted.map((d, k) => {
    const t = tiles[k];
    const [x0, x1] = [t.x + gap, Math.max(t.x + gap + 1e-4, t.x + t.w - gap)];
    // y of the layout goes down the screen: it comes towards the eye
    const [y0, y1] = [D - t.y - t.h + gap, Math.max(D - t.y - t.h + gap + 1e-4, D - t.y - gap)];
    return { d, x0, x1, y0, y1, z: Math.max(0.01, (lift(d) / tallest) * H) };
  });
  const v = view(c, s);
  const cam = camera(
    v,
    [0, W, 0, D, 0, H],
    {
      x: 6,
      y: small ? 4 : s.rotate ? 32 : 8,
      w: Math.max(1, c.w - 12),
      h: Math.max(1, c.h - bottom - (small ? 8 : s.rotate ? 40 : 16)),
    },
    !!s.rotate,
  );
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  paint(cam, prism(rect(0, 0, W, D), -0.02, 0), c.theme.grid, g);
  const F = c.theme.font;
  const shapes = new Map<number, SVGGElement>();
  for (const b of behind(cam, boxes)) {
    const one = svgEl('g', { 'data-series': b.d.name }, g);
    paint(cam, prism(rect(b.x0, b.y0, b.x1, b.y1), 0, b.z), b.d.color, one);
    shapes.set(b.d.i, one);
    const [bx, by] = cam.at((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 0);
    grow(c, one, bx, by, 'Y', 100 + b.d.i * 40, 600);
    if (small) continue;
    // a name on the top of the tile when it holds it
    const top = rect(b.x0, b.y0, b.x1, b.y1).map(([x, y]) => cam.at(x, y, b.z));
    const xs = top.map((q) => q[0]);
    const ys = top.map((q) => q[1]);
    const wide = (Math.max(...xs) - Math.min(...xs)) * 0.62;
    const high = (Math.max(...ys) - Math.min(...ys)) * 0.6;
    if (v.elevation < 25) continue;
    const [tx, ty] = cam.at((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z);
    const label = fit(b.d.name, wide, 11, F);
    if (high < 13 || wide < 26 || (label !== b.d.name && label.length < 4)) continue;
    const two = high >= 28 && textWidth(c.fmt(b.d.value), 11, F) <= wide;
    {
      const ink = { size: 11, anchor: 'middle' as const, fill: c.theme.strong };
      for (const t of [
        text(c, tx, ty + (two ? -1 : 4), label, one, { ...ink, weight: 600 }),
        ...(two ? [text(c, tx, ty + 13, b.d.label ?? c.fmt(b.d.value), one, ink)] : []),
      ]) {
        t.setAttribute('stroke', c.theme.surface);
        t.setAttribute('stroke-width', '3');
        t.setAttribute('stroke-opacity', '0.75');
        t.setAttribute('paint-order', 'stroke');
        t.setAttribute('pointer-events', 'none');
      }
    }
  }
  // tiles read from the largest
  boxes.forEach((b, index) => {
    const one = shapes.get(b.d.i)!;
    const [tx, ty] = cam.at((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z);
    const rows = [
      { color: b.d.color, name: '', value: b.d.label ?? c.fmt(b.d.value) },
      { name: '', value: percent(c, b.d.value, total) },
    ];
    if (Number.isFinite(b.d.height)) rows.push({ name: 'Height', value: c.fmt(b.d.height!) });
    mark(c, one, {
      label: b.d.name,
      value: b.d.value,
      index,
      color: b.d.color,
      item: b.d,
      title: b.d.name,
      rows,
      x: tx,
      y: ty,
    });
    if (s.onItemClick && b.d.id !== undefined) clickable(one, b.d.name, () => s.onItemClick!(b.d.id!));
  });
}

export const treemap3d: ChartDefinition<Treemap3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 10, 89);
  },
  describe: (s) => `3D treemap, ${(s.data ?? []).length} tiles`,
  table: (s) => [['', 'Value', 'Height'], ...(s.data ?? []).map((d) => [d.name, d.value, d.height ?? null])],
};
