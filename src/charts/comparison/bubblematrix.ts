import { inkOn, isNum, SIZE, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { labelStride } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { BubbleMatrixSpec } from '../../specs/comparison.ts';
import { grow, row, series, tips } from '../shared.ts';

function draw(c: Ctx, s: BubbleMatrixSpec): void {
  const F = c.theme.font;
  const color = c.color('bubblematrix', s.color, 0);
  const L = 10 + Math.min(c.w * 0.3, 140, Math.max(0, ...s.rows.map((r) => textWidth(r, SIZE, F))));
  const T = 22;
  const W = (c.w - L - 2) / Math.max(1, s.columns.length);
  const H = (c.h - T - 2) / Math.max(1, s.rows.length);
  const most = Math.max(0, ...s.values.flat().filter(isNum).map(Math.abs));
  // the area of a circle follows its value
  const radius = (v: number) => (most ? Math.sqrt(Math.abs(v) / most) : 0) * Math.max(0, Math.min(W, H) / 2 - 2);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const rowEvery = labelStride(s.rows.length, c.h - T, 14);
  s.rows.forEach((r, i) => {
    const y = T + (i + 0.5) * H;
    svgEl('line', { x1: L, x2: c.w - 2, y1: y, y2: y, stroke: c.theme.grid }, back);
    if (i % rowEvery) return;
    const t = text(c, L - 8, y + 4, fit(r, L - 10, SIZE, F), back, { anchor: 'end' });
    if (t.textContent !== r) svgEl('title', {}, t, r);
  });
  const colEvery = labelStride(
    s.columns.length,
    c.w - L,
    8 + Math.min(80, Math.max(16, ...s.columns.map((x) => textWidth(x, SIZE, F)))),
  );
  s.columns.forEach((x, j) => {
    const cx = L + (j + 0.5) * W;
    svgEl('line', { x1: cx, x2: cx, y1: T, y2: c.h - 2, stroke: c.theme.grid }, back);
    if (j % colEvery === 0)
      text(c, cx, 14, fit(x, W * colEvery - 4, SIZE, F), back, { anchor: 'middle', fill: c.theme.muted });
  });
  const g = series(c);
  s.rows.forEach((r, i) =>
    s.columns.forEach((x, j) => {
      const v = s.values[i]?.[j];
      if (!isNum(v)) return;
      const cx = L + (j + 0.5) * W;
      const cy = T + (i + 0.5) * H;
      const rad = radius(v);
      const e = svgEl(
        'circle',
        {
          cx,
          cy,
          r: rad,
          fill: color,
          'fill-opacity': v < 0 ? 0.35 : 0.85,
          stroke: color,
          'data-series': r,
        },
        g,
      );
      grow(c, e, cx, cy, '', Math.min(700, (i + j) * 30), 500);
      tips(c, e, `${r} · ${x}`, [row(c, color, '', v)]);
      const label = c.fmt(v);
      if (s.labels !== false && rad * 2 > textWidth(label, 10, F) + 4 && rad > 7)
        text(c, cx, cy + 3.5, label, g, { anchor: 'middle', size: 10, fill: inkOn(color) }).setAttribute(
          'pointer-events',
          'none',
        );
    }),
  );
}

export const bubblematrix: ChartDefinition<BubbleMatrixSpec> = {
  draw,
  describe: (s) => `${s.rows.length} × ${s.columns.length}`,
  table: (s) => [
    ['', ...s.columns],
    ...s.rows.map((r, i) => [r, ...s.columns.map((_, j) => s.values[i]?.[j] ?? null)]),
  ],
};
