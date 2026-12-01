import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Bars3DSpec } from '../../specs/comparison.ts';
import { series, grow, tips, row } from '../shared.ts';

/** Each face of a column takes a part of the light. */
const faces = [
  ['', 0],
  ['#000000', 0.16],
  ['#000000', 0.34],
] as const;

function draw(c: Ctx, s: Bars3DSpec): void {
  const rows = s.rows.length;
  const cols = s.columns.length;
  if (!rows || !cols) return;
  const most = Math.max(1, ...s.values.flat().filter(isNum));
  const side = Math.min((c.w - 60) / ((rows + cols) * 0.87), (c.h * 0.9) / ((rows + cols) * 0.5 + 3));
  const tall = Math.max(20, c.h - (rows + cols) * side * 0.5 - 46);
  const ox = c.w / 2 + ((rows - cols) * side * 0.87) / 2;
  const oy = tall + 12;
  const at = (i: number, j: number, z = 0): [number, number] => [
    ox + (j - i) * side * 0.87,
    oy + (i + j) * side * 0.5 - z,
  ];
  const path = (p: [number, number][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
  const floor = svgEl('g', { 'data-part': 'axes' }, c.svg);
  for (let i = 0; i <= rows; i++)
    svgEl('path', { d: `M${at(i, 0).join(' ')}L${at(i, cols).join(' ')}`, stroke: c.theme.grid }, floor);
  for (let j = 0; j <= cols; j++)
    svgEl('path', { d: `M${at(0, j).join(' ')}L${at(rows, j).join(' ')}`, stroke: c.theme.grid }, floor);
  s.rows.forEach((r, i) => {
    const [x, y] = at(i + 0.5, cols);
    text(c, x + 8, y + 10, r, floor, { size: 11 });
  });
  s.columns.forEach((k, j) => {
    const [x, y] = at(rows, j + 0.5);
    text(c, x - 8, y + 10, k, floor, { size: 11, anchor: 'end' });
  });
  const g = series(c);
  const m = 0.16;
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const v = s.values[i]?.[j];
      if (!isNum(v)) continue;
      const z = (Math.max(0, v) / most) * tall;
      const color = c.color(s.rows[i], s.colors?.[i], i);
      const [a, b, d, e] = [
        [i + m, j + m],
        [i + m, j + 1 - m],
        [i + 1 - m, j + 1 - m],
        [i + 1 - m, j + m],
      ] as [number, number][];
      const col = svgEl('g', { 'data-series': s.rows[i] }, g);
      const shapes = [
        [at(...a, z), at(...b, z), at(...d, z), at(...e, z)],
        [at(...b), at(...b, z), at(...d, z), at(...d)],
        [at(...e), at(...e, z), at(...d, z), at(...d)],
      ];
      shapes.forEach((p, k) => {
        svgEl('path', { d: path(p), fill: color }, col);
        if (faces[k][0]) svgEl('path', { d: path(p), fill: faces[k][0], 'fill-opacity': faces[k][1] }, col);
      });
      const base = at(i + 0.5, j + 0.5);
      grow(c, col, base[0], base[1], 'Y', (i + j) * 60, 600);
      tips(c, col, `${s.rows[i]}, ${s.columns[j]}`, [row(c, color, '', v)]);
    }
}

export const bars3d: ChartDefinition<Bars3DSpec> = {
  draw,
  describe: (s) => `${s.rows.length} × ${s.columns.length}`,
  table: (s) => [
    ['', ...s.columns],
    ...s.rows.map((r, i) => [r, ...s.columns.map((_, j) => s.values[i]?.[j] ?? null)]),
  ],
};
