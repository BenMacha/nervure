import { clickable, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Polar3DSpec } from '../../specs/3d.ts';
import { grow, percent } from '../shared.ts';
import { seriesLegend } from './kit.ts';
import { camera, clamp, line, mark, paint, prism, turnable, viewOf } from './space.ts';

const STEP = Math.PI / 30;

function draw(c: Ctx, s: Polar3DSpec): void {
  const all = (s.data ?? [])
    .filter((d) => d.value >= 0)
    .map((d, i) => ({ ...d, color: c.color(d.name, d.color, i), at: i }));
  const data = all.filter((d) => !c.hidden.has(d.name));
  const n = data.length;
  const bottom = seriesLegend(c, { legend: s.legend ?? (c.w < 420 || s.labels === false) }, all);
  if (!n) {
    text(c, c.w / 2, (c.h - bottom) / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const most = Math.max(...data.map((d) => d.value)) || 1;
  const total = data.reduce((t, d) => t + d.value, 0);
  const tall = clamp(s.height ?? 0.35, 0.05, 2);
  const named = s.labels !== false && c.w >= 420 && !s.legend;
  const small = c.w < 150 || c.h < 90;
  const v = viewOf(c, s, 20, 48, 10, 90);
  const R = 1.08;
  const side = named ? 70 : 6;
  const cam = camera(
    v,
    [-R, R, -R, R, 0, tall],
    {
      x: side,
      y: small ? 4 : s.rotate ? 30 : named ? 16 : 8,
      w: Math.max(1, c.w - 2 * side),
      h: Math.max(1, c.h - bottom - (small ? 8 : s.rotate ? 38 : named ? 32 : 16)),
    },
    true,
    R,
  );
  // rings of the floor at a quarter, a half and the whole of the largest value
  const floor = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const ringAt = (r: number) =>
    Array.from({ length: 73 }, (_, k): [number, number] =>
      cam.at(r * Math.cos((k / 72) * 2 * Math.PI), r * Math.sin((k / 72) * 2 * Math.PI), 0),
    );
  svgEl('path', { d: `${line(ringAt(1))}Z`, fill: c.theme.grid, 'fill-opacity': 0.35, stroke: c.theme.grid }, floor);
  for (const f of [0.25, 0.5, 0.75]) {
    const r = s.radius === 'equal' ? f : Math.sqrt(f);
    svgEl('path', { d: line(ringAt(r)), fill: 'none', stroke: c.theme.grid }, floor);
  }
  const wedge = (2 * Math.PI) / n;
  const gap = Math.min(0.04, wedge * 0.06);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  // angles from the far side, clockwise seen from above
  const P = (a: number, r: number): [number, number] => [r * Math.sin(a), r * Math.cos(a)];
  const pieces = data.map((d, i) => {
    const [a, b] = [i * wedge + gap / 2, (i + 1) * wedge - gap / 2];
    const m = (a + b) / 2;
    const r = s.radius === 'equal' ? 1 : Math.sqrt(d.value / most);
    const h = Math.max(0.004, (d.value / most) * tall);
    const steps = Math.max(1, Math.ceil((b - a) / STEP));
    // the corners of the floor, anticlockwise: the arc runs backwards
    const base: [number, number][] = [
      [0, 0],
      ...Array.from({ length: steps + 1 }, (_, k) => P(b - ((b - a) * k) / steps, r)),
    ];
    const shift = P(m, 0.02);
    return {
      d,
      i,
      m,
      r,
      h,
      base: base.map(([x, y]): [number, number] => [x + shift[0], y + shift[1]]),
      deep: cam.depth(...P(m, 1), 0),
    };
  });
  const labels = svgEl('g', { 'data-part': 'labels' }, c.svg);
  for (const p of [...pieces].sort((x, y) => x.deep - y.deep)) {
    const { d, i, m, r, h } = p;
    const one = svgEl('g', { 'data-series': d.name }, g);
    paint(cam, prism(p.base, 0, h), d.color, one);
    const [tx, ty] = cam.at(...P(m, r * 0.62), h);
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
    const [cx, cy] = cam.at(0, 0, 0);
    grow(c, one, cx, cy, '', i * 60, 600);
    if (named) {
      // beyond a far wedge, the name goes above its top
      const [lx, ly] = cam.at(...P(m, 1.14), p.deep < cam.depth(0, 0, 0) ? h : 0);
      text(c, lx, ly + 4, fit(d.name, side + 40, 11, c.theme.font), labels, {
        anchor: Math.abs(lx - cx) < 8 ? 'middle' : lx < cx ? 'end' : 'start',
        size: 11,
      });
    }
  }
  for (const list of c.marks) list.sort((a, b) => (a.point?.index ?? 0) - (b.point?.index ?? 0));
}

export const polar3d: ChartDefinition<Polar3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 20, 48, 10, 90), 10, 90);
  },
  describe: (s) => `3D polar area chart, ${(s.data ?? []).length} wedges`,
  table: (s) => [['', 'Value'], ...(s.data ?? []).map((d) => [d.name, d.value])],
};
