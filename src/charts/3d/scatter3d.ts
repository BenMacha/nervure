import { isNum, legend, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Scatter3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import { camera, clamp, line, mark, shade, turnable, viewOf, walls, type Box, roomy } from './space.ts';

const SIDE = 1.6;
const TALL = 1.1;

function draw(c: Ctx, s: Scatter3DSpec): void {
  const all = (s.series ?? []).map((x, i) => ({ ...x, color: c.color(x.name, x.color, i), at: i }));
  const shown = all.filter((x) => !c.hidden.has(x.name));
  const bottom =
    s.legend !== false && roomy(c) && (s.legend || all.length > 1)
      ? legend(
          c,
          all.map((x) => ({ name: x.name, color: x.color })),
          true,
        )
      : 0;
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
  const [r0, r1] = s.radius ?? [3, 14];
  const scale = Math.min(1, Math.max(0.35, Math.min(c.w, c.h) / 360));
  const radius = (v: number | undefined): number => {
    if (!sizes.length || !isNum(v)) return Math.max(1.5, ((r0 + r1) / 3) * scale);
    const [lo, hi] = [Math.min(...sizes), Math.max(...sizes)];
    // the area, not the radius, follows the value
    const t = Math.sqrt((v - lo) / (hi - lo || 1));
    return Math.max(1, (r0 + (r1 - r0) * clamp(t, 0, 1)) * scale);
  };
  const box: Box = [0, SIDE, 0, SIDE, 0, TALL];
  const F = c.theme.font;
  const small = c.w < 150 || c.h < 90;
  const left = small ? 4 : 10 + Math.max(0, ...dz.ticks.map((t) => textWidth(c.fmt(t), 11, F)));
  const v = viewOf(c, s, 35, 22, 0, 89);
  const tall = !small && (!!s.rotate || !!s.titles?.z);
  const cam = camera(
    v,
    box,
    {
      x: left,
      y: small ? 4 : tall ? 30 : 12,
      w: Math.max(1, c.w - left - (small ? 4 : 30)),
      h: Math.max(1, c.h - bottom - (small ? 8 : tall ? 66 : 48)),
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
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const t = s.titles ?? {};
  const dots = shown.flatMap((x) =>
    (x.data ?? []).flatMap((p, index) => {
      if (!isNum(p.x) || !isNum(p.y) || !isNum(p.z)) return [];
      const [wx, wy, wz] = [X(p.x), Y(p.y), Z(p.z)];
      return [{ x, p, index, wx, wy, wz, d: cam.depth(wx, wy, wz) }];
    }),
  );
  const floor = svgEl('g', { 'data-part': 'drops' }, c.svg);
  c.svg.insertBefore(floor, g);
  const later: (() => void)[] = [];
  const order: number[] = [];
  for (const dot of dots.sort((a, b) => a.d - b.d)) {
    const { x, p, wx, wy, wz } = dot;
    const [px, py] = cam.at(wx, wy, wz);
    const r = radius(p.size);
    if (s.drops) {
      const [fx, fy] = cam.at(wx, wy, 0);
      svgEl(
        'path',
        {
          d: line([
            [px, py],
            [fx, fy],
          ]),
          stroke: x.color,
          'stroke-opacity': 0.45,
          fill: 'none',
        },
        floor,
      );
      svgEl(
        'ellipse',
        {
          cx: fx,
          cy: fy,
          rx: r * 0.8,
          ry: Math.max(0.5, r * 0.8 * Math.sin((cam.view.elevation * Math.PI) / 180)),
          fill: x.color,
          'fill-opacity': 0.25,
        },
        floor,
      );
    }
    const e = svgEl(
      'circle',
      {
        cx: px,
        cy: py,
        r,
        fill: x.color,
        stroke: shade(x.color, -0.35),
        'stroke-width': 1,
        'fill-opacity': 0.9,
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
    later.push(() => {
      mark(
        c,
        e,
        {
          series: x.name,
          label: title,
          value: p.z,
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
    });
    order.push(x.at * 1e6 + dot.index);
  }
  // marks are read in the order of the data, not in the order they are drawn
  order
    .map((key, k) => ({ key, k }))
    .sort((a, b) => a.key - b.key)
    .forEach(({ k }) => later[k]());
  appear(c, g, 0, 600);
  appear(c, floor, 200, 600);
}

export const scatter3d: ChartDefinition<Scatter3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 35, 22, 0, 89), 0, 89);
  },
  describe: (s) =>
    `3D scatter, ${(s.series ?? []).reduce((t, x) => t + (x.data ?? []).length, 0)} points in ${(s.series ?? []).length} series`,
  table: (s) => [
    ['Series', s.titles?.x ?? 'x', s.titles?.y ?? 'y', s.titles?.z ?? 'z', 'Size'],
    ...(s.series ?? []).flatMap((x) =>
      (x.data ?? []).map((p) => [p.label ? `${x.name}: ${p.label}` : x.name, p.x, p.y, p.z, p.size ?? null]),
    ),
  ],
};
