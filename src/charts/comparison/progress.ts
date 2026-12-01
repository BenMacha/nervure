import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ProgressSpec } from '../../specs/comparison.ts';
import { counted, series, grow, tips } from '../shared.ts';

function draw(c: Ctx, s: ProgressSpec): void {
  const n = Math.max(1, s.data.length);
  const details = s.data.some((d) => d.detail);
  const step = Math.min(details ? 82 : 64, c.h / n);
  const top = (c.h - step * n) / 2;
  const g = series(c);
  const h = Math.max(4, Math.min(12, step * 0.28));
  s.data.forEach((d, i) => {
    const color = c.color(d.name, d.color, i);
    const max = d.max ?? 100;
    const y = top + i * step + step * 0.42;
    const share = Math.max(0, Math.min(1, d.value / (max || 1)));
    const value = `${c.fmt(d.value)}${s.unit ?? ''}`;
    text(c, 0, y - 6, fit(d.name, c.w - textWidth(value, 12, c.theme.font) - 12, 12, c.theme.font), g);
    const figure = text(c, c.w, y - 6, '', g, { anchor: 'end', weight: 700, fill: c.theme.strong });
    counted(c, figure, d.value, s.unit);
    svgEl('rect', { x: 0, y, width: c.w, height: h, rx: h / 2, fill: c.theme.grid }, g);
    const e = svgEl(
      'rect',
      { x: 0, y, width: c.w * share, height: h, rx: h / 2, fill: color, 'data-series': d.name },
      g,
    );
    grow(c, e, 0, 0, 'X', i * 100, 800);
    if (d.target !== undefined) {
      const x = c.w * Math.max(0, Math.min(1, d.target / (max || 1)));
      svgEl(
        'rect',
        { x: x - 1.5, y: y - 3, width: 3, height: h + 6, rx: 1.5, fill: c.theme.strong, 'data-part': 'target' },
        g,
      );
    }
    if (d.detail) text(c, 0, y + h + 15, fit(d.detail, c.w, 11, c.theme.font), g, { size: 11, fill: c.theme.muted });
    tips(c, e, d.name, [{ color, name: '', value }]);
  });
}

export const progress: ChartDefinition<ProgressSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value', 'Max'], ...s.data.map((d) => [d.name, d.value, d.max ?? 100])],
};
