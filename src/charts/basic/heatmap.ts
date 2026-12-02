import { addMark, hover, inkOn, isNum, said, SIZE, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { labelStride } from '../../core/scale.ts';
import { series } from '../shared.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { HeatmapSpec } from '../../types.ts';

function draw(c: Ctx, s: HeatmapSpec): void {
  const F = c.theme.font;
  const color = c.color('heatmap', s.color, 0);
  const L = 10 + Math.min(s.labelWidth ?? 140, c.w * 0.35, Math.max(0, ...s.rows.map((r) => textWidth(r, SIZE, F))));
  const B = c.h - 24;
  const W = (c.w - L) / Math.max(1, s.columns.length);
  const H = B / Math.max(1, s.rows.length);
  c.area = { x: L, y: 0, width: c.w - L, height: B };
  const all = s.values.flat().filter(isNum);
  const lo = Math.min(...all, Infinity);
  const hi = Math.max(...all, -Infinity);
  const g = series(c);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  s.rows.forEach((r, i) => {
    if (i % labelStride(s.rows.length, B, 14) === 0) {
      const t = text(c, L - 8, (i + 0.5) * H + 4, fit(r, L - 10, SIZE, F), back, { anchor: 'end' });
      if (t.textContent !== r) svgEl('title', {}, t, r);
    }
  });
  const every = labelStride(
    s.columns.length,
    c.w - L,
    8 + Math.max(16, ...s.columns.map((x) => textWidth(x, SIZE, F))),
  );
  s.columns.forEach((x, j) => {
    if (j % every === 0) text(c, L + (j + 0.5) * W, B + 17, x, back, { anchor: 'middle' });
  });
  s.rows.forEach((r, i) =>
    s.columns.forEach((x, j) => {
      const v = s.values[i]?.[j];
      const f = isNum(v) ? (hi > lo ? (v - lo) / (hi - lo) : 1) : null;
      const e = svgEl(
        'rect',
        {
          x: L + j * W + 1,
          y: i * H + 1,
          width: Math.max(0, W - 2),
          height: Math.max(0, H - 2),
          rx: 3,
          fill: f == null ? c.theme.grid : color,
          'fill-opacity': f == null ? 0.5 : 0.1 + 0.9 * f,
        },
        g,
      );
      if (c.anim) c.animate(e, [{ opacity: 0 }, { opacity: 1 }], 350, Math.min(600, (i + j) * 18));
      const title = `${r} · ${x}`;
      const rows = [{ name: '', value: isNum(v) ? c.fmt(v) : '–' }];
      const point = { series: r, label: x, value: v ?? undefined, index: j };
      addMark(c, { el: e, title, rows, label: said(title, rows), point }, i);
      hover(c, e, (px, py) => c.tip(px, py, title, rows, point));
      if (s.labels && isNum(v) && W > textWidth(c.fmt(v), 11, F) + 4 && H > 15) {
        const t = text(c, L + (j + 0.5) * W, (i + 0.5) * H + 4, c.fmt(v), g, {
          anchor: 'middle',
          size: 11,
          fill: f! > 0.8 ? inkOn(color) : c.theme.strong,
        });
        t.setAttribute('pointer-events', 'none');
      }
    }),
  );
}

export const heatmap: ChartDefinition<HeatmapSpec> = {
  draw,
  describe: (s) => `${s.rows.length} × ${s.columns.length}`,
  table: (s) => [
    ['', ...s.columns],
    ...s.rows.map((r, i) => [r, ...s.columns.map((_, j) => s.values[i]?.[j] ?? null)]),
  ],
};
