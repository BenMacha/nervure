import { clickable, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Cylinder3DSpec } from '../../specs/3d.ts';
import { grow, percent } from '../shared.ts';
import { camera, circle, clamp, line, mark, outline, paint, prism, turnable, viewOf } from './space.ts';

const TALL = 1.5;
const R = 0.34;

function draw(c: Ctx, s: Cylinder3DSpec): void {
  const data = (s.data ?? [])
    .filter((d) => Number.isFinite(d.value))
    .map((d, i) => ({ ...d, color: c.color(d.name, d.color, i), at: i }));
  const n = data.length;
  if (!n) {
    text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const most = Math.max(...data.map((d) => d.value));
  const size = (d: { max?: number }) => (d.max && d.max > 0 ? d.max : s.max && s.max > 0 ? s.max : most > 0 ? most : 1);
  const small = c.w < 150 || c.h < 90;
  const named = !small;
  const v = viewOf(c, s, 0, 18, 0, 70);
  const cam = camera(
    v,
    [0, n, 0, 1, 0, TALL],
    {
      x: 6,
      y: small ? 4 : s.rotate ? 34 : 22,
      w: Math.max(1, c.w - 12),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 62 : 46)),
    },
    !!s.rotate,
  );
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const unit = s.unit ?? '';
  const glass = c.theme.muted;
  const F = c.theme.font;
  const later: [number, () => void][] = [];
  data
    .map((d, i) => ({ d, i, deep: cam.depth(i + 0.5, 0.5, 0) }))
    .sort((a, b) => a.deep - b.deep)
    .forEach(({ d, i }) => {
      const [x, y] = [i + 0.5, 0.5];
      const one = svgEl('g', { 'data-series': d.name }, g);
      const ring = circle(x, y, R, 36);
      const rim = (z: number) => ring.map(([px, py]) => cam.at(px, py, z));
      // a shadow on the floor, then the inside of the glass seen through its front
      svgEl(
        'path',
        {
          d: outline(circle(x, y, R * 1.12, 36).map(([px, py]) => cam.at(px, py, 0))),
          fill: c.theme.strong,
          'fill-opacity': 0.08,
        },
        one,
      );
      const tank = prism(ring, 0, TALL);
      for (const f of tank)
        if (!cam.facing(f.n) && Math.abs(f.n[2]) < 0.5)
          svgEl(
            'path',
            { d: outline(f.pts.map((p) => cam.at(...p))), fill: glass, 'fill-opacity': 0.13, stroke: 'none' },
            one,
          );
      svgEl('path', { d: outline(rim(0)), fill: glass, 'fill-opacity': 0.12 }, one);
      const cap = size(d);
      const level = clamp(d.value / cap, 0, 1) * TALL;
      const liquid = svgEl('g', {}, one);
      if (level > 0)
        paint(cam, prism(circle(x, y, R * 0.94, 36), 0.004, Math.max(0.01, level)), d.color, liquid, {
          'fill-opacity': 1,
        });
      const [bx, by] = cam.at(x, y, 0);
      grow(c, liquid, bx, by, 'Y', i * 90, 700);
      // the front of the glass, its rims, its edges and a gleam
      for (const f of tank)
        if (cam.facing(f.n) && Math.abs(f.n[2]) < 0.5)
          svgEl(
            'path',
            { d: outline(f.pts.map((p) => cam.at(...p))), fill: '#ffffff', 'fill-opacity': 0.05, stroke: 'none' },
            one,
          );
      const top = rim(TALL);
      const low = rim(0);
      const lefts = top.reduce((b, p, k) => (p[0] < top[b][0] ? k : b), 0);
      const rights = top.reduce((b, p, k) => (p[0] > top[b][0] ? k : b), 0);
      const pen = { fill: 'none', stroke: glass, 'stroke-opacity': 0.75, 'stroke-width': 1.1 };
      svgEl('path', { d: outline(top), ...pen }, one);
      svgEl('path', { d: line([top[lefts], low[lefts]]), ...pen }, one);
      svgEl('path', { d: line([top[rights], low[rights]]), ...pen }, one);
      // the near half of the bottom rim
      const near = ring.map(([px, py], k) => ({ k, d: cam.depth(px, py, 0) })).filter((p) => p.d >= cam.depth(x, y, 0));
      if (near.length > 1)
        svgEl(
          'path',
          {
            d: line(near.sort((a, b) => cam.at(...ring[a.k], 0)[0] - cam.at(...ring[b.k], 0)[0]).map((p) => low[p.k])),
            ...pen,
          },
          one,
        );
      const gx = top[lefts][0] * 0.72 + top[rights][0] * 0.28;
      const [, gy0] = cam.at(x, y, TALL * 0.92);
      const [, gy1] = cam.at(x, y, TALL * 0.12);
      svgEl(
        'path',
        {
          d: line([
            [gx, gy0],
            [gx, gy1],
          ]),
          stroke: '#ffffff',
          'stroke-opacity': 0.45,
          'stroke-width': Math.max(1, cam.k * 0.05),
          'stroke-linecap': 'round',
        },
        one,
      );
      const [tx, ty] = cam.at(x, y, Math.max(level, 0.01));
      const rows = [
        { color: d.color, name: '', value: `${d.label ?? c.fmt(d.value)}${unit}` },
        { name: 'Full', value: percent(c, d.value, cap) },
        { name: 'Size', value: `${c.fmt(cap)}${unit}` },
      ];
      later.push([
        i,
        () => {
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
        },
      ]);
      if (s.onItemClick && d.id !== undefined) clickable(one, d.name, () => s.onItemClick!(d.id!));
      if (named) {
        const room = Math.max(20, top[rights][0] - top[lefts][0] + 16);
        const up = Math.min(...top.map((p) => p[1]));
        text(c, (top[lefts][0] + top[rights][0]) / 2, up - 6, fit(percent(c, d.value, cap), room, 12, F), one, {
          anchor: 'middle',
          size: 12,
          weight: 700,
          fill: c.theme.strong,
        });
        const down = Math.max(...low.map((p) => p[1]));
        text(c, (top[lefts][0] + top[rights][0]) / 2, down + 15, fit(d.name, room, 11, F), one, {
          anchor: 'middle',
          size: 11,
        });
      }
    });
  later.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
}

export const cylinder3d: ChartDefinition<Cylinder3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 0, 18, 0, 70), 0, 70);
  },
  describe: (s) => `3D tanks, ${(s.data ?? []).length} tanks`,
  table: (s) => [['', 'Value', 'Size'], ...(s.data ?? []).map((d) => [d.name, d.value, d.max ?? s.max ?? null])],
};
