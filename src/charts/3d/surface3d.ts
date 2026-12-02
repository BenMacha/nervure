import { addMark, isNum, pointerAt, said, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Surface3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import {
  camera,
  middle,
  normalOf,
  outline,
  ramp,
  shade,
  turnable,
  viewOf,
  walls,
  type Box,
  type Vec,
} from './space.ts';

const SIDE = 1.6;
const TALL = 0.9;

function draw(c: Ctx, s: Surface3DSpec): void {
  const z = s.z ?? [];
  const rows = z.length;
  const cols = Math.max(0, ...z.map((r) => r?.length ?? 0));
  if (!rows || !cols) return;
  const values = z.flatMap((r) => (r ?? []).filter(isNum));
  if (!values.length) {
    text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const domain = niceDomain(values, { count: Math.max(2, Math.min(5, Math.floor(c.h / 60))) });
  const h = linear(domain, 0, TALL);
  const [lo, hi] = [Math.min(...values), Math.max(...values)];
  const p = c.theme.palette;
  const colors = s.colors?.length ? s.colors : [p[0] ?? '#30466b', p[2] ?? '#2a9d8f', p[3] ?? '#e9b44c'];
  const colorOf = (v: number) => ramp(colors, (v - lo) / (hi - lo || 1));
  // the grid fills a square floor, whatever its number of rows and columns
  const X = (j: number) => (cols > 1 ? (j / (cols - 1)) * SIDE : SIDE / 2);
  const Y = (i: number) => (rows > 1 ? (i / (rows - 1)) * SIDE : SIDE / 2);
  const box: Box = [0, SIDE, 0, SIDE, 0, TALL];
  const F = c.theme.font;
  const small = c.w < 150 || c.h < 90;
  const left = small ? 4 : 10 + Math.max(0, ...domain.ticks.map((t) => textWidth(c.fmt(t), 11, F)));
  const v = viewOf(c, s, 35, 28, 0, 89);
  const cam = camera(
    v,
    box,
    {
      x: left,
      y: small ? 4 : s.rotate || s.titles?.z ? 30 : 10,
      w: Math.max(1, c.w - left - (small ? 4 : 30)),
      h: Math.max(1, c.h - (small ? 8 : s.rotate || s.titles?.z ? 66 : 46)),
    },
    !!s.rotate,
  );
  const names = (list: string[] | undefined, count: number, at: (i: number) => number) =>
    (list ?? []).slice(0, count).map((label, i) => ({ at: at(i), label }));
  walls(c, cam, box, {
    ticks: domain.ticks.map((t) => ({ z: h(t), label: c.fmt(t) })),
    columns: names(s.x, cols, X),
    rows: names(s.y, rows, Y),
    titles: s.titles,
  });
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const at = (i: number, j: number): Vec | null => {
    const val = z[i]?.[j];
    return isNum(val) ? [X(j), Y(i), h(val)] : null;
  };
  const cells: { pts: Vec[]; i: number; j: number; mean: number; d: number }[] = [];
  for (let i = 0; i < rows - 1; i++)
    for (let j = 0; j < cols - 1; j++) {
      const pts = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)];
      if (pts.some((x) => !x)) continue;
      const ok = pts as Vec[];
      const mean = [z[i][j], z[i][j + 1], z[i + 1][j + 1], z[i + 1][j]].reduce<number>((t, x) => t + (x ?? 0), 0) / 4;
      cells.push({ pts: ok, i, j, mean, d: cam.depth(...middle(ok)) });
    }
  const wire = !!s.wireframe;
  // far cells first: the near ones cover them
  for (const cell of cells.sort((a, b) => a.d - b.d)) {
    let n = normalOf(cell.pts);
    if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
    // a face seen from below is in the shade
    const tone = cam.facing(n) ? cam.tone(n) : -0.35;
    const color = colorOf(cell.mean);
    const fill = wire ? c.theme.surface : shade(color, tone * 0.8);
    svgEl(
      'path',
      {
        d: outline(cell.pts.map((q) => cam.at(...q))),
        fill,
        stroke: wire ? color : fill,
        'stroke-width': wire ? 1 : 0.5,
        'stroke-linejoin': 'round',
        'data-i': cell.i,
        'data-j': cell.j,
      },
      g,
    );
  }
  // each value is a mark; the rows are read with the up and down keys
  const xName = (j: number) => s.x?.[j] ?? String(j + 1);
  const yName = (i: number) => s.y?.[i] ?? String(i + 1);
  const titles = s.titles ?? {};
  const markAt = (i: number, j: number) => {
    const val = z[i]?.[j];
    if (!isNum(val)) return null;
    const [px, py] = cam.at(X(j), Y(i), h(val));
    const title = `${titles.x ?? 'x'} ${xName(j)}, ${titles.y ?? 'y'} ${yName(i)}`;
    const rowsOf = [{ color: colorOf(val), name: titles.z ?? '', value: c.fmt(val) }];
    return { px, py, title, rows: rowsOf, point: { series: yName(i), label: xName(j), value: val, index: j } };
  };
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const m = markAt(i, j);
      if (m)
        addMark(c, { point: m.point, title: m.title, rows: m.rows, label: said(m.title, m.rows), x: m.px, y: m.py }, i);
    }
  const show = (e: Event): void => {
    const cell = e.target as Element;
    const i = Number(cell.getAttribute('data-i'));
    const j = Number(cell.getAttribute('data-j'));
    if (!cell.hasAttribute('data-i')) return;
    const [px, py] = pointerAt(c, e);
    const best = [markAt(i, j), markAt(i, j + 1), markAt(i + 1, j + 1), markAt(i + 1, j)]
      .filter((x) => x !== null)
      .sort((a, b) => Math.hypot(a.px - px, a.py - py) - Math.hypot(b.px - px, b.py - py))[0];
    if (best) c.tip(best.px, best.py, best.title, best.rows, best.point);
  };
  g.addEventListener('pointermove', show);
  g.addEventListener('pointerdown', show);
  g.addEventListener('pointerleave', () => c.hide());
  appear(c, g, 0, 700);
}

export const surface3d: ChartDefinition<Surface3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 35, 28, 0, 89), 0, 89);
  },
  describe: (s) =>
    `3D surface, ${(s.z ?? []).length} rows by ${Math.max(0, ...(s.z ?? []).map((r) => r?.length ?? 0))} columns`,
  table: (s) => {
    const cols = Math.max(0, ...(s.z ?? []).map((r) => r?.length ?? 0));
    return [
      ['', ...Array.from({ length: cols }, (_, j) => s.x?.[j] ?? String(j + 1))],
      ...(s.z ?? []).map((r, i) => [
        s.y?.[i] ?? String(i + 1),
        ...Array.from({ length: cols }, (_, j) => r?.[j] ?? null),
      ]),
    ];
  },
};
