import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Base3D, Histogram3DSpec } from '../../specs/3d.ts';
import { grow } from '../shared.ts';
import { colorBar, scaleColors } from './kit.ts';
import { camera, clamp, mark, paint, prism, ramp, rect, turnable, viewOf, walls, type Box } from './space.ts';

export interface Grid {
  z: (number | null)[][];
  x?: string[];
  y?: string[];
  colors?: string[];
  width: number;
  titles?: { x?: string; y?: string; z?: string };
  /** A heatmap: low tiles, a colour scale, no axis of heights. */
  tiles: boolean;
  height: number;
  view: [number, number];
}

/** Boxes on a grid of rows and columns, as high as their value and coloured by it. */
export function grid(c: Ctx, s: Base3D, o: Grid): void {
  const z = Array.isArray(o.z) ? o.z : [];
  const rows = z.length;
  const cols = Math.max(0, ...z.map((r) => r?.length ?? 0));
  const values = z.flatMap((r) => (r ?? []).filter(isNum));
  if (!rows || !cols || !values.length) {
    text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const [lo, hi] = [Math.min(...values), Math.max(...values)];
  const colors = scaleColors(c, o.colors);
  const colorOf = (v: number) => ramp(colors, (v - lo) / (hi - lo || 1));
  const bottom = o.tiles ? colorBar(c, colors, lo, hi) : 0;
  const domain = niceDomain(values, { zero: true, count: Math.max(2, Math.min(5, Math.floor(c.h / 60))) });
  // the grid keeps square cells; the longer side is 2 long
  const side = 2 / Math.max(rows, cols);
  const [W, D] = [cols * side, rows * side];
  const H = o.tiles ? side * o.height : Math.max(W, D) * 0.6;
  // a tile keeps a thickness at the lowest value, a column starts at zero
  const h = o.tiles
    ? (v: number) => side * 0.06 + ((v - Math.min(0, lo)) / (hi - Math.min(0, lo) || 1)) * (H - side * 0.06)
    : linear(domain, 0, H);
  const zero = o.tiles ? 0 : clamp(h(0), 0, H);
  const box: Box = [0, W, 0, D, 0, H];
  const small = c.w < 150 || c.h < 90;
  const left =
    small || o.tiles ? 4 : 10 + Math.max(0, ...domain.ticks.map((t) => textWidth(c.fmt(t), 11, c.theme.font)));
  const v = viewOf(c, s, o.view[0], o.view[1], 5, 89);
  const tall = !small && (!!s.rotate || !!o.titles?.z);
  const cam = camera(
    v,
    box,
    {
      x: left + (small ? 0 : 24),
      y: small ? 4 : tall ? 30 : 12,
      w: Math.max(1, c.w - left - (small ? 4 : 52)),
      h: Math.max(1, c.h - bottom - (small ? 8 : tall ? 66 : 48)),
    },
    !!s.rotate,
  );
  // the first row is at the back
  const X = (j: number) => (j + 0.5) * side;
  const Y = (i: number) => D - (i + 0.5) * side;
  walls(c, cam, box, {
    ticks: o.tiles ? [] : domain.ticks.map((t) => ({ z: h(t), label: c.fmt(t) })),
    columns: (o.x ?? []).slice(0, cols).map((label, j) => ({ at: X(j), label })),
    // the names of the rows are written below: one above the other, they need less room than walls() keeps
    rows: (o.y ?? []).slice(0, rows).map((_, i) => ({ at: Y(i), label: '' })),
    titles: o.titles,
  });
  if (!small && o.y?.length) {
    const fx = cam.facing([1, 0, 0]) ? W : 0;
    const out = (14 / cam.k) * (fx ? 1 : -1);
    const pts = o.y.slice(0, rows).map((_, i) => cam.at(fx + out, Y(i), 0));
    const gap = pts.length > 1 ? Math.abs(pts[1][1] - pts[0][1]) : 99;
    const every = Math.max(1, Math.ceil(13 / Math.max(1, gap)));
    const [cx] = cam.at(W / 2, D / 2, 0);
    const names = svgEl('g', { 'data-part': 'axes' }, c.svg);
    pts.forEach(([px, py], i) => {
      if (i % every) return;
      const name = fit(o.y![i], 80, 11, c.theme.font);
      const wide = textWidth(name, 11, c.theme.font);
      // kept inside the drawing
      const x = px < cx ? Math.max(px, wide + 2) : Math.min(px, c.w - wide - 2);
      text(c, x, py + 4, name, names, { anchor: px < cx ? 'end' : 'start', size: 11 });
    });
  }
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const half = (clamp(o.width, 0.2, 1) * side) / 2;
  const cells: { i: number; j: number; val: number; d: number }[] = [];
  z.forEach((r, i) =>
    (r ?? []).forEach((val, j) => {
      if (isNum(val)) cells.push({ i, j, val, d: cam.depth(X(j), Y(i), 0) });
    }),
  );
  const later: [number, () => void][] = [];
  const t = o.titles ?? {};
  for (const cell of cells.sort((a, b) => a.d - b.d)) {
    const { i, j, val } = cell;
    const [x, y] = [X(j), Y(i)];
    const top = h(val);
    const color = colorOf(val);
    const one = svgEl('g', { 'data-i': i, 'data-j': j }, g);
    paint(
      cam,
      prism(rect(x - half, y - half, x + half, y + half), Math.min(zero, top), Math.max(zero, top)),
      color,
      one,
    );
    const [px, py] = cam.at(x, y, Math.max(zero, top));
    const col = o.x?.[j] ?? String(j + 1);
    const row = o.y?.[i] ?? String(i + 1);
    const title = `${t.x ? `${t.x} ` : ''}${col}, ${t.y ? `${t.y} ` : ''}${row}`;
    const rowsOf = [{ color, name: t.z ?? '', value: c.fmt(val) }];
    later.push([
      i * 1e4 + j,
      () => {
        mark(c, one, { series: row, label: col, value: val, index: j, color, title, rows: rowsOf, x: px, y: py }, i);
      },
    ]);
    const [bx, by] = cam.at(x, y, zero);
    grow(c, one, bx, by, 'Y', (i + j) * 25, 500);
  }
  later.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
}

export const gridTable = (z: (number | null)[][], x?: string[], y?: string[]): (string | number | null)[][] => {
  const cols = Math.max(0, ...z.map((r) => r?.length ?? 0));
  return [
    ['', ...Array.from({ length: cols }, (_, j) => x?.[j] ?? String(j + 1))],
    ...z.map((r, i) => [y?.[i] ?? String(i + 1), ...Array.from({ length: cols }, (_, j) => r?.[j] ?? null)]),
  ];
};

export const histogram3d: ChartDefinition<Histogram3DSpec> = {
  draw: (c, s) => {
    grid(c, s, {
      z: s.z ?? [],
      x: s.x,
      y: s.y,
      colors: s.colors,
      width: s.width ?? 0.7,
      titles: s.titles,
      tiles: false,
      height: 0,
      view: [35, 30],
    });
    turnable(c, s, viewOf(c, s, 35, 30, 5, 89), 5, 89);
  },
  describe: (s) =>
    `3D histogram, ${(s.z ?? []).length} rows by ${Math.max(0, ...(s.z ?? []).map((r) => r?.length ?? 0))} columns`,
  table: (s) => gridTable(s.z ?? [], s.x, s.y),
};
