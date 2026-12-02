import { isNum, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Line3DSpec } from '../../specs/3d.ts';
import { appear, trace } from '../shared.ts';
import { ball, seriesLegend } from './kit.ts';
import { camera, clamp, line, mark, shade, turnable, viewOf, walls, type Box } from './space.ts';

const SIDE = 1.6;
const TALL = 1.1;

function draw(c: Ctx, s: Line3DSpec): void {
  const all = (s.series ?? []).map((x, i) => ({ ...x, color: c.color(x.name, x.color, i), at: i }));
  const shown = all.filter((x) => !c.hidden.has(x.name));
  const bottom = seriesLegend(c, s, all);
  const ok = (p: { x: number; y: number; z: number }) => isNum(p.x) && isNum(p.y) && isNum(p.z);
  const points = shown.flatMap((x) => (x.data ?? []).filter(ok));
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
  const box: Box = [0, SIDE, 0, SIDE, 0, TALL];
  const small = c.w < 150 || c.h < 90;
  const left = small ? 4 : 10 + Math.max(0, ...dz.ticks.map((t) => textWidth(c.fmt(t), 11, c.theme.font)));
  const v = viewOf(c, s, 35, 25, 0, 89);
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
  const floor = svgEl('g', { 'data-part': 'drops' }, c.svg);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const t = s.titles ?? {};
  const scale = clamp(Math.min(c.w, c.h) / 360, 0.45, 1);
  const r = 4.5 * scale;
  const wide = Math.max(1.2, 3 * scale);
  // pieces of the paths and balls, all sorted from the farthest to the nearest, so that crossings are right
  const items: { d: number; draw: () => void }[] = [];
  const later: [number, () => void][] = [];
  const shadows: SVGPathElement[] = [];
  for (const x of shown) {
    const pts = (x.data ?? []).map((p, index) => ({ p, index })).filter(({ p }) => ok(p));
    const w = pts.map(({ p }) => [X(p.x), Y(p.y), Z(p.z)] as const);
    const one = svgEl('g', { 'data-series': x.name }, g);
    if (s.shadow !== false && w.length > 1)
      shadows.push(
        svgEl(
          'path',
          {
            d: line(w.map((q) => cam.at(q[0], q[1], 0))),
            fill: 'none',
            stroke: c.theme.strong,
            'stroke-opacity': 0.18,
            'stroke-width': wide,
            'stroke-linejoin': 'round',
            'stroke-linecap': 'round',
          },
          floor,
        ),
      );
    if (s.drops)
      for (const q of w)
        svgEl(
          'path',
          {
            d: line([cam.at(...q), cam.at(q[0], q[1], 0)]),
            stroke: x.color,
            'stroke-opacity': 0.35,
            'stroke-dasharray': '2 3',
            fill: 'none',
          },
          floor,
        );
    for (let i = 0; i < w.length - 1; i++) {
      const [a, b] = [w[i], w[i + 1]];
      const near = cam.depth((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      items.push({
        d: near,
        draw: () =>
          svgEl(
            'path',
            {
              d: line([cam.at(...a), cam.at(...b)]),
              fill: 'none',
              // farther pieces a little darker
              stroke: shade(x.color, clamp(near * 0.18, -0.25, 0.12)),
              'stroke-width': wide,
              'stroke-linecap': 'round',
            },
            one,
          ),
      });
    }
    pts.forEach(({ p, index }, k) => {
      const [px, py] = cam.at(...w[k]);
      const title = p.label ?? `${x.name} ${index + 1}`;
      const rows = [
        { color: x.color, name: t.x ?? 'x', value: c.fmt(p.x) },
        { name: t.y ?? 'y', value: c.fmt(p.y) },
        { name: t.z ?? 'z', value: c.fmt(p.z) },
      ];
      const e = svgEl('circle', {
        cx: px,
        cy: py,
        r: s.markers === false ? Math.max(4, r * 1.6) : r,
        fill: s.markers === false ? 'transparent' : ball(c, x.color),
        stroke: s.markers === false ? 'none' : shade(x.color, -0.45),
        'stroke-width': 0.8,
      });
      items.push({ d: cam.depth(...w[k]) + 1e-6, draw: () => one.appendChild(e) });
      later.push([
        x.at * 1e6 + index,
        () => {
          mark(
            c,
            e,
            { series: x.name, label: title, value: p.z, index, color: x.color, item: p, title, rows, x: px, y: py },
            x.at,
          );
        },
      ]);
    });
    appear(c, one, x.at * 150, 600);
  }
  items.sort((a, b) => a.d - b.d).forEach((it) => it.draw());
  later.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  for (const p of shadows) trace(c, p, 0, 900);
}

export const line3d: ChartDefinition<Line3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 35, 25, 0, 89), 0, 89);
  },
  describe: (s) =>
    `3D line chart, ${(s.series ?? []).length} paths through ${(s.series ?? []).reduce((t, x) => t + (x.data ?? []).length, 0)} points`,
  table: (s) => [
    ['Series', s.titles?.x ?? 'x', s.titles?.y ?? 'y', s.titles?.z ?? 'z'],
    ...(s.series ?? []).flatMap((x) =>
      (x.data ?? []).map((p) => [p.label ? `${x.name}: ${p.label}` : x.name, p.x, p.y, p.z]),
    ),
  ],
};
