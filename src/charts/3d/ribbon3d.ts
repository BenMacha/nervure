import { addMark, isNum, legend, pointerAt, said, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Ribbon3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import {
  camera,
  clamp,
  middle,
  normalOf,
  outline,
  shade,
  turnable,
  viewOf,
  walls,
  type Box,
  type Face,
  type Vec,
  roomy,
} from './space.ts';

/** Points of a run, with more points between them when the line is smooth. */
function profile(run: [number, number][], smooth: boolean): [number, number][] {
  if (!smooth || run.length < 3) return run;
  const out: [number, number][] = [];
  const at = (i: number) => run[clamp(i, 0, run.length - 1)];
  for (let i = 0; i < run.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 6; k++) {
      const t = k / 6;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(run[run.length - 1]);
  return out;
}

function draw(c: Ctx, s: Ribbon3DSpec): void {
  const cats = s.categories ?? [];
  const n = cats.length;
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
  if (!n) return;
  const values = shown.flatMap((x) => (x.data ?? []).filter(isNum));
  const domain = niceDomain(values, {
    zero: true,
    count: Math.max(2, Math.min(6, Math.floor(c.h / 50))),
    min: s.min,
    max: s.max,
  });
  const H = clamp(n * 0.22, 1.2, 3);
  const z = linear(domain, 0, H);
  const base = clamp(z(0), 0, H);
  const m = Math.max(1, shown.length);
  const span = Math.max(1, n - 1);
  const box: Box = [-0.4, span + 0.4, 0, m, 0, H];
  const F = c.theme.font;
  const small = c.w < 150 || c.h < 90;
  const left = small ? 4 : 10 + Math.max(0, ...domain.ticks.map((t) => textWidth(c.fmt(t), 11, F)));
  const right = small ? 4 : 16;
  const v = viewOf(c, s, 32, 24, 5, 80);
  const cam = camera(
    v,
    box,
    {
      x: left,
      y: small ? 4 : s.rotate ? 30 : 10,
      w: Math.max(1, c.w - left - right),
      h: Math.max(1, c.h - bottom - (small ? 8 : s.rotate ? 58 : 38)),
    },
    !!s.rotate,
  );
  const thick = clamp(s.thickness ?? 0.6, 0.05, 1);
  walls(c, cam, box, {
    ticks: domain.ticks.map((t) => ({ z: z(t), label: c.fmt(t) })),
    columns: cats.map((label, i) => ({ at: i, label })),
  });
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  // the first series stands at the back
  shown
    .map((x, k) => ({ x, k, y: m - 1 - k + 0.5, deep: cam.depth(span / 2, m - 1 - k + 0.5, 0) }))
    .sort((a, b) => a.deep - b.deep)
    .forEach(({ x, k, y }) => {
      const [ya, yb] = [y - thick / 2, y + thick / 2];
      const one = svgEl('g', { 'data-series': x.name }, g);
      // a ribbon for each run of numbers between two gaps
      const runs: [number, number][][] = [[]];
      cats.forEach((_, i) => {
        const val = x.data?.[i];
        if (isNum(val)) runs[runs.length - 1].push([i, z(val)]);
        else if (runs[runs.length - 1].length) runs.push([]);
      });
      for (const run of runs.filter((r) => r.length)) {
        const pts = profile(
          run.length === 1
            ? [
                [run[0][0] - 0.2, run[0][1]],
                [run[0][0] + 0.2, run[0][1]],
              ]
            : run,
          s.curve === 'smooth',
        );
        const sides: Face[] = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const [[x0, z0], [x1, z1]] = [pts[i], pts[i + 1]];
          const quad: Vec[] = [
            [x0, ya, z0],
            [x1, ya, z1],
            [x1, yb, z1],
            [x0, yb, z0],
          ];
          let nrm = normalOf(quad);
          // the top of the ribbon looks away from its base
          if (nrm[2] * ((z0 + z1) / 2 - base) < 0) nrm = [-nrm[0], -nrm[1], -nrm[2]];
          sides.push({ pts: quad, n: nrm });
        }
        const [first, last] = [pts[0], pts[pts.length - 1]];
        sides.push({
          pts: [
            [first[0], ya, base],
            [first[0], ya, first[1]],
            [first[0], yb, first[1]],
            [first[0], yb, base],
          ],
          n: [-1, 0, 0],
        });
        sides.push({
          pts: [
            [last[0], ya, base],
            [last[0], ya, last[1]],
            [last[0], yb, last[1]],
            [last[0], yb, base],
          ],
          n: [1, 0, 0],
        });
        const cap = (yy: number): Vec[] => [
          [first[0], yy, base],
          ...pts.map(([px, pz]): Vec => [px, yy, pz]),
          [last[0], yy, base],
        ];
        const caps: Face[] = [
          { pts: cap(ya), n: [0, -1, 0] },
          { pts: cap(yb), n: [0, 1, 0] },
        ];
        const face = (f: Face) => {
          const fill = shade(x.color, cam.tone(f.n));
          svgEl(
            'path',
            {
              d: outline(f.pts.map((p) => cam.at(...p))),
              fill,
              stroke: fill,
              'stroke-width': 0.6,
              'stroke-linejoin': 'round',
            },
            one,
          );
        };
        sides
          .filter((f) => cam.facing(f.n))
          .map((f) => ({ f, d: cam.depth(...middle(f.pts)) }))
          .sort((a, b) => a.d - b.d)
          .forEach(({ f }) => face(f));
        caps.filter((f) => cam.facing(f.n)).forEach(face);
      }
      // the points, read with the keyboard and the pointer
      const near = cam.facing([0, -1, 0]) ? ya : yb;
      const spots = cats.flatMap((cat, i) => {
        const val = x.data?.[i];
        if (!isNum(val)) return [];
        const [px, py] = cam.at(i, near, z(val));
        const rows = [{ color: x.color, name: x.name, value: c.fmt(val) }];
        const point = { series: x.name, label: cat, value: val, index: i, color: x.color };
        addMark(c, { point, title: cat, rows, label: said(cat, rows), x: px, y: py }, k);
        return [{ px, py, cat, rows, point }];
      });
      c.bind(one, { series: x.name, label: x.name, index: -1, color: x.color });
      const show = (e: Event): void => {
        const [px, py] = pointerAt(c, e);
        const best = spots.reduce<(typeof spots)[number] | null>(
          (b, p) => (!b || Math.hypot(p.px - px, p.py - py) < Math.hypot(b.px - px, b.py - py) ? p : b),
          null,
        );
        if (!best) return;
        one.setAttribute('opacity', '0.88');
        c.tip(best.px, best.py, best.cat, best.rows, best.point);
      };
      one.addEventListener('pointermove', show);
      one.addEventListener('pointerdown', show);
      one.addEventListener('pointerleave', () => {
        one.removeAttribute('opacity');
        c.hide();
      });
      appear(c, one, k * 120, 500);
    });
}

export const ribbon3d: ChartDefinition<Ribbon3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 32, 24, 5, 80), 5, 80);
  },
  describe: (s) => `3D ribbons, ${(s.series ?? []).length} series over ${(s.categories ?? []).length} categories`,
  table: (s) => [
    ['', ...(s.series ?? []).map((x) => x.name)],
    ...(s.categories ?? []).map((cat, i) => [cat, ...(s.series ?? []).map((x) => x.data?.[i] ?? null)]),
  ],
};
