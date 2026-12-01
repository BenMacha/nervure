import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { labelStride } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PunchcardSpec } from '../../specs/grid.ts';
import { series, grow, tips, row } from '../shared.ts';

function draw(c: Ctx, s: PunchcardSpec): void {
  const F = c.theme.font;
  const L = 10 + Math.min(c.w * 0.3, Math.max(0, ...s.rows.map((r) => textWidth(r, 12, F))));
  const B = c.h - 22;
  const w = (c.w - L) / Math.max(1, s.columns.length);
  const h = B / Math.max(1, s.rows.length);
  const most = Math.max(1, ...s.values.flat().filter(isNum));
  const color = c.color('punchcard', s.color, 0);
  const biggest = Math.max(1, Math.min(w, h) / 2 - 1);
  const g = series(c);
  const every = labelStride(s.columns.length, c.w - L, 8 + Math.max(0, ...s.columns.map((x) => textWidth(x, 11, F))));
  s.columns.forEach((x, j) => {
    if (j % every === 0) text(c, L + (j + 0.5) * w, c.h - 5, x, g, { anchor: 'middle', size: 11 });
  });
  s.rows.forEach((r, i) => {
    svgEl(
      'line',
      { x1: L, x2: c.w, y1: (i + 0.5) * h, y2: (i + 0.5) * h, stroke: c.theme.grid, 'stroke-opacity': 0.6 },
      g,
    );
    text(c, L - 8, (i + 0.5) * h + 4, fit(r, L - 10, 12, F), g, { anchor: 'end' });
    s.columns.forEach((k, j) => {
      const v = s.values[i]?.[j];
      if (!isNum(v) || v <= 0) return;
      const e = svgEl(
        'circle',
        {
          cx: L + (j + 0.5) * w,
          cy: (i + 0.5) * h,
          r: Math.max(0.8, Math.sqrt(v / most) * biggest),
          fill: color,
          'fill-opacity': 0.85,
        },
        g,
      );
      grow(c, e, L + (j + 0.5) * w, (i + 0.5) * h, '', Math.min(700, (i + j) * 25), 350);
      tips(c, e, `${r}, ${k}`, [row(c, color, '', v)]);
    });
  });
}

export const punchcard: ChartDefinition<PunchcardSpec> = {
  draw,
  describe: (s) => `${s.rows.length} × ${s.columns.length}`,
  table: (s) => [
    ['', ...s.columns],
    ...s.rows.map((r, i) => [r, ...s.columns.map((_, j) => s.values[i]?.[j] ?? null)]),
  ],
};
