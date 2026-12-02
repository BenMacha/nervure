import { clickable, legend, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { Lot, Lots3DSpec } from '../../../specs/themes-living.ts';
import { appear } from '../../shared.ts';
import { camera, mark, paint, prism, rect, roomy, turnable, viewOf, type Box } from '../../3d/space.ts';
import { GOOD, nothing, num, WATCH } from './kit.ts';

const USUAL: Record<string, string> = { free: GOOD, available: GOOD, reserved: WATCH, option: WATCH, sold: '#c8384f' };
const FLOOR = 1;
const statesOf = (s: Lots3DSpec) => {
  const seen = s.states?.length ? [...s.states] : ['free', 'reserved', 'sold'];
  for (const f of s.floors ?? []) for (const l of f.lots ?? []) if (!seen.includes(l.state)) seen.push(l.state);
  return seen;
};
const floorName = (f: { name?: string }, i: number) => f.name ?? (i ? `Floor ${i}` : 'Ground floor');

function draw(c: Ctx, s: Lots3DSpec): void {
  const floors = (s.floors ?? []).filter((f) => (f.lots ?? []).length);
  if (!floors.length) {
    nothing(c);
    return;
  }
  const states = statesOf(s);
  const colorOf = (st: string) => c.color(st, s.colors?.[st] ?? USUAL[st], states.indexOf(st));
  const lots = floors.flatMap((f) => f.lots);
  const count = (st: string) => lots.filter((l) => l.state === st).length;
  const bottom =
    s.legend !== false && roomy(c)
      ? legend(
          c,
          states.filter(count).map((st) => ({ name: st, color: colorOf(st), value: String(count(st)) })),
        )
      : 0;
  // lots of a floor on one row, or two rows (front and back) when there are many
  const most = Math.max(...floors.map((f) => f.lots.length));
  const rows = most > 4 ? 2 : 1;
  const across = Math.ceil(most / rows);
  const W = across * 1.1;
  const D = rows * 1.1;
  const H = floors.length * FLOOR;
  const box: Box = [0, W, 0, D, 0, H + 0.12];
  const small = c.w < 150 || c.h < 90;
  const head = small ? 4 : 24;
  const v = viewOf(c, s, 35, 24, 5, 80);
  const cam = camera(
    v,
    box,
    {
      x: small ? 4 : 14,
      y: head + (s.rotate ? 26 : 0),
      w: Math.max(1, c.w - (small ? 8 : 28)),
      h: Math.max(1, c.h - bottom - head - (s.rotate ? 30 : 8)),
    },
    !!s.rotate,
  );
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  // the ground the building stands on
  paint(cam, prism(rect(-0.3, -0.3, W + 0.3, D + 0.3), -0.06, 0), c.theme.grid, g);
  interface Unit {
    lot: Lot;
    f: number;
    k: number;
    x0: number;
    y0: number;
    deep: number;
  }
  const units: Unit[] = [];
  floors.forEach((fl, f) =>
    fl.lots.forEach((lot, k) => {
      const col = k % across;
      const row = Math.floor(k / across);
      // the first row is the front: the side the eye stands on at the first view
      const x0 = col * 1.1 + 0.05;
      const y0 = (rows - 1 - row) * 1.1 + 0.05;
      units.push({ lot, f, k, x0, y0, deep: cam.depth(x0 + 0.5, y0 + 0.5, f) });
    }),
  );
  const later: [number, () => void][] = [];
  units
    .sort((a, b) => a.f - b.f || a.deep - b.deep)
    .forEach((u) => {
      const color = colorOf(u.lot.state);
      const one = svgEl('g', { 'data-series': u.lot.state }, g);
      const z0 = u.f * FLOOR + 0.04;
      const z1 = (u.f + 1) * FLOOR - 0.04;
      // a slab under each floor, then the lot with a window band
      paint(cam, prism(rect(u.x0 - 0.05, u.y0 - 0.05, u.x0 + 1.05, u.y0 + 1.05), z0 - 0.04, z0), '#9aa5ad', one);
      paint(cam, prism(rect(u.x0, u.y0, u.x0 + 1, u.y0 + 1), z0, z1), color, one);
      // windows: only the faces on the walls, never inside the lot
      const glass = [
        ...prism(rect(u.x0 + 0.2, u.y0 - 0.004, u.x0 + 0.8, u.y0 + 1.004), z0 + 0.35, z1 - 0.2).filter(
          (f) => Math.abs(f.n[1]) > 0.9,
        ),
        ...prism(rect(u.x0 - 0.004, u.y0 + 0.2, u.x0 + 1.004, u.y0 + 0.8), z0 + 0.35, z1 - 0.2).filter(
          (f) => Math.abs(f.n[0]) > 0.9,
        ),
      ];
      paint(cam, glass, '#dfe9f0', one, { opacity: 0.6 });
      const [tx, ty] = cam.at(u.x0 + 0.5, u.y0 + 0.5, z1);
      const l = u.lot;
      const rows: { color?: string; name: string; value: string }[] = [{ color, name: 'State', value: l.state }];
      rows.push({ name: 'Floor', value: floorName(floors[u.f], u.f) });
      if (l.rooms != null) rows.push({ name: 'Rooms', value: num(c, l.rooms) });
      if (l.area != null) rows.push({ name: 'Area', value: `${num(c, l.area)} m²` });
      if (l.price != null) rows.push({ name: 'Price', value: c.fmt(l.price) });
      if (c.anim) c.animate(one, [{ opacity: 0 }, { opacity: 1 }], 300, u.f * 160 + u.k * 25);
      later.push([
        u.f * 1e3 + u.k,
        () => {
          mark(c, one, {
            series: l.state,
            label: l.name,
            index: u.f * 1e3 + u.k,
            color,
            item: l,
            title: l.name,
            rows,
            x: tx,
            y: ty,
          });
          if (s.onItemClick) clickable(one, l.name, () => s.onItemClick!(l.name));
        },
      ]);
    });
  // the roof
  paint(cam, prism(rect(-0.05, -0.05, W + 0.05, D + 0.05), H, H + 0.12), '#7d8790', g);
  later.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  if (!small) {
    const sold = count('sold');
    const t = text(
      c,
      4,
      15,
      fit(
        `${lots.length} lots on ${floors.length} floors${sold ? ` · ${sold} sold, ${Math.round((sold / lots.length) * 100)} %` : ''}`,
        c.w - 40,
        12,
        c.theme.font,
      ),
      c.svg,
      { size: 12, weight: 700, fill: c.theme.strong },
    );
    t.setAttribute('data-part', 'summary');
    appear(c, t, 0, 300);
  }
}

export const lots3d: ChartDefinition<Lots3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    if ((s.floors ?? []).some((f) => (f.lots ?? []).length)) turnable(c, s, viewOf(c, s, 35, 24, 5, 80), 5, 80);
  },
  describe: (s) => {
    const lots = (s.floors ?? []).flatMap((f) => f.lots ?? []);
    if (!lots.length) return 'Building lots, no data';
    return `${lots.length} lots on ${(s.floors ?? []).length} floors: ${statesOf(s)
      .map((st) => `${lots.filter((l) => l.state === st).length} ${st}`)
      .join(', ')}`;
  },
  table: (s) => [
    ['Lot', 'Floor', 'State', 'Rooms', 'Area m²', 'Price'],
    ...(s.floors ?? []).flatMap((f, i) =>
      (f.lots ?? []).map((l): Cell[] => [
        l.name,
        floorName(f, i),
        l.state,
        l.rooms ?? null,
        l.area ?? null,
        l.price ?? null,
      ]),
    ),
  ],
};
