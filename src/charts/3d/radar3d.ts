import { isNum, legend, text, type Ctx, type Row } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Radar3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import {
  camera,
  clamp,
  line,
  mark,
  middle,
  nothing,
  outline,
  roomy,
  shade,
  turnable,
  viewOf,
  type Vec,
} from './space.ts';

const view = (c: Ctx, s: Radar3DSpec) => viewOf(c, s, 0, 40, 5, 89);
const THICK = 0.06;

function draw(c: Ctx, s: Radar3DSpec): void {
  const axes = s.axes ?? [];
  const m = axes.length;
  const all = (s.series ?? []).map((x, i) => ({ ...x, color: c.color(x.name, x.color, i) }));
  const shown = all.filter((x) => !c.hidden.has(x.name));
  const bottom =
    s.legend !== false && roomy(c) && (s.legend || all.length > 1)
      ? legend(
          c,
          all.map((x) => ({ name: x.name, color: x.color })),
          true,
        )
      : 0;
  if (m < 3) {
    nothing(c);
    return;
  }
  const values = shown.flatMap((x) => (x.data ?? []).filter(isNum));
  const domain = niceDomain([0, ...values], { zero: true, count: 4, min: 0, max: s.max });
  const top = domain.max > 0 ? domain.max : 1;
  const radius = (v: number | null | undefined) => (isNum(v) ? clamp(v / top, 0, 1.05) : 0);
  const step = clamp(1.4 / Math.max(1, shown.length), 0.16, 0.34);
  const H = Math.max(step, shown.length * step);
  const angle = (i: number) => (i / m) * Math.PI * 2;
  // the first axis points away from the eye, the others turn clockwise seen from above
  const P = (i: number, r: number, z: number): Vec => [r * Math.sin(angle(i)), r * Math.cos(angle(i)), z];
  const small = c.w < 150 || c.h < 90;
  const F = c.theme.font;
  const named = !small;
  const longest = named ? Math.min(90, Math.max(...axes.map((a) => textWidth(a, 11, F)))) : 0;
  const v = view(c, s);
  const cam = camera(
    v,
    [-1, 1, -1, 1, 0, H],
    {
      x: 6 + longest,
      y: small ? 4 : s.rotate ? 34 : 18,
      w: Math.max(1, c.w - 12 - 2 * longest),
      h: Math.max(1, c.h - bottom - (small ? 8 : s.rotate ? 52 : 36)),
    },
    true,
    1,
  );
  // the web on the floor: rings at the ticks, spokes and names
  const web = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const pen = { fill: 'none', stroke: c.theme.grid, 'stroke-width': 1 };
  svgEl(
    'path',
    {
      d: outline(axes.map((_, i) => cam.at(...P(i, 1, 0)))),
      fill: c.theme.grid,
      'fill-opacity': 0.22,
      stroke: c.theme.grid,
    },
    web,
  );
  for (const t of domain.ticks)
    if (t > 0) svgEl('path', { ...pen, d: outline(axes.map((_, i) => cam.at(...P(i, t / top, 0)))) }, web);
  for (let i = 0; i < m; i++) svgEl('path', { ...pen, d: line([cam.at(0, 0, 0), cam.at(...P(i, 1, 0))]) }, web);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  shown.forEach((x, k) => {
    const z0 = k * step;
    const z1 = z0 + THICK;
    const one = svgEl('g', { 'data-series': x.name }, g);
    // the rim at this level, to read the plate against
    if (k > 0 || !shown.length)
      svgEl(
        'path',
        {
          ...pen,
          d: outline(axes.map((_, i) => cam.at(...P(i, 1, z0)))),
          'stroke-dasharray': '3 3',
          stroke: c.theme.muted,
          'stroke-opacity': 0.5,
        },
        one,
      );
    const r = axes.map((_, i) => Math.max(0.015, radius(x.data?.[i])));
    const sides = axes
      .map((_, i) => {
        const j = (i + 1) % m;
        const pts: Vec[] = [P(i, r[i], z0), P(j, r[j], z0), P(j, r[j], z1), P(i, r[i], z1)];
        const [ax, ay] = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]];
        const len = Math.hypot(ax, ay) || 1;
        // the edges turn clockwise seen from above: their outer side is on the left of the way
        const n: Vec = [-ay / len, ax / len, 0];
        const [mx, my, mz] = middle(pts);
        return { pts, n, deep: cam.depth(mx, my, mz) };
      })
      .filter((f) => cam.facing(f.n))
      .sort((p, q) => p.deep - q.deep);
    for (const f of sides) {
      const fill = shade(x.color, cam.tone(f.n));
      svgEl('path', { d: outline(f.pts.map((p) => cam.at(...p))), fill, stroke: fill, 'stroke-width': 0.5 }, one);
    }
    svgEl(
      'path',
      {
        d: outline(axes.map((_, i) => cam.at(...P(i, r[i], z1)))),
        fill: shade(x.color, cam.tone([0, 0, 1])),
        'fill-opacity': 0.88,
        stroke: shade(x.color, -0.15),
        'stroke-width': 1,
        'stroke-linejoin': 'round',
      },
      one,
    );
    appear(c, one, k * 120, 400);
    axes.forEach((a, i) => {
      const val = x.data?.[i];
      const [px, py] = cam.at(...P(i, r[i], z1));
      const dot = svgEl(
        'circle',
        { cx: px, cy: py, r: small ? 1.5 : 3, fill: x.color, stroke: c.theme.surface, 'stroke-width': 1 },
        one,
      );
      const rows: Row[] = [{ color: x.color, name: x.name, value: isNum(val) ? c.fmt(val) : '–' }];
      mark(
        c,
        dot,
        {
          series: x.name,
          label: a,
          value: isNum(val) ? val : undefined,
          index: i,
          color: x.color,
          title: a,
          rows,
          x: px,
          y: py,
        },
        k,
      );
    });
  });
  const zt = Math.max(0, shown.length - 1) * step + THICK;
  // the names of the near half on the floor, those of the far half above the highest plate: out of the plates
  if (named)
    names(
      c,
      axes,
      (i) => {
        const near = cam.depth(...P(i, 1, 0)) > cam.depth(0, 0, 0) + 0.05;
        return cam.at(...P(i, 1.1, near ? 0 : zt));
      },
      cam.at(0, 0, zt / 2),
    );
}

/** Names of the axes around the highest plate, where nothing covers them. */
function names(c: Ctx, axes: string[], at: (i: number) => [number, number], centre: [number, number]): void {
  const g = svgEl('g', { 'data-part': 'labels' }, c.svg);
  axes.forEach((a, i) => {
    const [x, y] = at(i);
    const anchor = Math.abs(x - centre[0]) < 8 ? 'middle' : x < centre[0] ? 'end' : 'start';
    const t = text(c, x, y + (y < centre[1] - 4 ? 0 : 8), fit(a, 90, 11, c.theme.font), g, { anchor, size: 11 });
    t.setAttribute('stroke', c.theme.surface);
    t.setAttribute('stroke-width', '3');
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('stroke-linejoin', 'round');
  });
}

export const radar3d: ChartDefinition<Radar3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 5, 89);
  },
  describe: (s) => `3D radar, ${(s.axes ?? []).length} axes, ${(s.series ?? []).length} series`,
  table: (s) => [
    ['', ...(s.series ?? []).map((x) => x.name)],
    ...(s.axes ?? []).map((a, i) => [a, ...(s.series ?? []).map((x) => x.data?.[i] ?? null)]),
  ],
};
