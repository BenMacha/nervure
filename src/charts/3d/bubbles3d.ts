import { isNum, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Bubbles3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import { ball, seriesLegend } from './kit.ts';
import { camera, clamp, mark, shade, turnable, viewOf, walls, type Box } from './space.ts';

const SIDE = 1.6;
const TALL = 1.1;

function draw(c: Ctx, s: Bubbles3DSpec): void {
  const all = (s.series ?? []).map((x, i) => ({ ...x, color: c.color(x.name, x.color, i), at: i }));
  const shown = all.filter((x) => !c.hidden.has(x.name));
  const bottom = seriesLegend(c, s, all);
  const points = shown.flatMap((x) => (x.data ?? []).filter((p) => isNum(p.x) && isNum(p.y) && isNum(p.z)));
  const count = Math.max(2, Math.min(5, Math.floor(c.w / 120)));
  const dx = niceDomain(
    points.map((p) => p.x),
    { count },
  );
  const dy = niceDomain(
    points.map((p) => p.y),
    { count },
  );
  const dz = niceDomain(
    points.map((p) => p.z),
    { count: Math.max(2, Math.min(5, Math.floor(c.h / 60))) },
  );
  const [X, Y, Z] = [linear(dx, 0, SIDE), linear(dy, 0, SIDE), linear(dz, 0, TALL)];
  const sizes = points.map((p) => p.size).filter(isNum);
  const [lo, hi] = [Math.min(...sizes), Math.max(...sizes)];
  const [r0, r1] = s.radius ?? [4, 24];
  const scale = clamp(Math.min(c.w, c.h) / 380, 0.3, 1);
  // the area, not the radius, follows the value
  const radius = (v: number | undefined): number =>
    Math.max(
      1.5,
      (isNum(v) && sizes.length ? r0 + (r1 - r0) * Math.sqrt(clamp((v - lo) / (hi - lo || 1), 0, 1)) : (r0 + r1) / 2) *
        scale,
    );
  const box: Box = [0, SIDE, 0, SIDE, 0, TALL];
  const small = c.w < 150 || c.h < 90;
  const left = small ? 4 : 10 + Math.max(0, ...dz.ticks.map((t) => textWidth(c.fmt(t), 11, c.theme.font)));
  const v = viewOf(c, s, 35, 22, 0, 89);
  const tall = !small && (!!s.rotate || !!s.titles?.z);
  // room for the largest bubble on every side
  const pad = small ? 2 : r1 * scale * 0.6;
  const cam = camera(
    v,
    box,
    {
      x: left + pad,
      y: (small ? 4 : tall ? 30 : 12) + pad,
      w: Math.max(1, c.w - left - (small ? 4 : 30) - 2 * pad),
      h: Math.max(1, c.h - bottom - (small ? 8 : tall ? 66 : 48) - 2 * pad),
    },
    !!s.rotate,
  );
  walls(c, cam, box, {
    ticks: dz.ticks.map((t) => ({ z: Z(t), label: c.fmt(t) })),
    columns: dx.ticks.map((t) => ({ at: X(t), label: c.fmt(t) })),
    rows: dy.ticks.map((t) => ({ at: Y(t), label: c.fmt(t) })),
    titles: s.titles,
    floorLines: { xs: dx.ticks.map(X), ys: dy.ticks.map(Y) },
  });
  const floor = svgEl('g', { 'data-part': 'drops' }, c.svg);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const t = s.titles ?? {};
  const flat = Math.sin((cam.view.elevation * Math.PI) / 180);
  const dots = shown
    .flatMap((x) =>
      (x.data ?? []).flatMap((p, index) =>
        isNum(p.x) && isNum(p.y) && isNum(p.z) ? [{ x, p, index, w: [X(p.x), Y(p.y), Z(p.z)] as const }] : [],
      ),
    )
    .map((d) => ({ ...d, d: cam.depth(...d.w) }));
  const later: [number, () => void][] = [];
  for (const dot of dots.sort((a, b) => a.d - b.d)) {
    const { x, p, w } = dot;
    const [px, py] = cam.at(...w);
    const r = radius(p.size);
    if (s.shadows !== false) {
      const [fx, fy] = cam.at(w[0], w[1], 0);
      svgEl('path', { d: `M${px} ${py}L${fx} ${fy}`, stroke: x.color, 'stroke-opacity': 0.3, fill: 'none' }, floor);
      svgEl(
        'ellipse',
        { cx: fx, cy: fy, rx: r * 0.9, ry: Math.max(0.5, r * 0.9 * flat), fill: c.theme.strong, 'fill-opacity': 0.14 },
        floor,
      );
    }
    const e = svgEl(
      'circle',
      {
        cx: px,
        cy: py,
        r,
        fill: ball(c, x.color),
        stroke: shade(x.color, -0.45),
        'stroke-width': 0.8,
        'fill-opacity': 0.94,
        'data-series': x.name,
      },
      g,
    );
    const rows = [
      { color: x.color, name: t.x ?? 'x', value: c.fmt(p.x) },
      { name: t.y ?? 'y', value: c.fmt(p.y) },
      { name: t.z ?? 'z', value: c.fmt(p.z) },
    ];
    if (isNum(p.size)) rows.push({ name: 'Size', value: c.fmt(p.size) });
    const title = p.label ?? x.name;
    later.push([
      x.at * 1e6 + dot.index,
      () => {
        mark(
          c,
          e,
          {
            series: x.name,
            label: title,
            value: p.size ?? p.z,
            index: dot.index,
            color: x.color,
            item: p,
            title,
            rows,
            x: px,
            y: py,
          },
          x.at,
        );
      },
    ]);
  }
  // marks are read in the order of the data, not in the order they are drawn
  later.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  appear(c, g, 0, 600);
  appear(c, floor, 200, 600);
}

export const bubbles3d: ChartDefinition<Bubbles3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 35, 22, 0, 89), 0, 89);
  },
  describe: (s) =>
    `3D bubble chart, ${(s.series ?? []).reduce((t, x) => t + (x.data ?? []).length, 0)} bubbles in ${(s.series ?? []).length} series`,
  table: (s) => [
    ['Series', s.titles?.x ?? 'x', s.titles?.y ?? 'y', s.titles?.z ?? 'z', 'Size'],
    ...(s.series ?? []).flatMap((x) =>
      (x.data ?? []).map((p) => [p.label ? `${x.name}: ${p.label}` : x.name, p.x, p.y, p.z, p.size ?? null]),
    ),
  ],
};
