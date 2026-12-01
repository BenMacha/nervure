import { inkOn, text, type Ctx, type Row } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PyramidSpec } from '../../specs/diagram.ts';
import { centred, grow, percent, series, tips } from '../shared.ts';

/** Levels from a narrow top to a wide base, each with its value and its share of the whole. */
function draw(c: Ctx, s: PyramidSpec): void {
  const data = s.data.filter((d) => d.name !== undefined);
  const n = data.length;
  if (!n) return;
  const F = c.theme.font;
  const all = data.reduce((t, d) => t + Math.max(0, d.value ?? 0), 0);
  const side = (d: (typeof data)[number]) =>
    d.value !== undefined ? `${c.fmt(d.value)}${all ? ` · ${percent(c, Math.max(0, d.value), all)}` : ''}` : '';
  const notes = data.some((d) => d.text);
  const wide = Math.max(0, ...data.map((d) => textWidth(side(d), 12, F)), notes ? 120 : 0);
  const labels = c.w < 260 ? 0 : Math.min(c.w * 0.42, wide + 26);
  const H = c.h - 4;
  const W = Math.max(10, Math.min(c.w - labels - 4, H * 1.5));
  const x0 = Math.max(0, (c.w - labels - W) / 2);
  const cx = x0 + W / 2;
  const gap = Math.min(4, H / n / 6);
  const weights = data.map((d) => (s.heights === 'value' ? Math.max(0, d.value ?? 0) : 1));
  const sum = weights.reduce((t, v) => t + v, 0) || 1;
  const half = (y: number) => (W / 2) * (0.12 + 0.88 * (y / H));
  const g = series(c);
  let y = 0;
  data.forEach((d, i) => {
    const y0 = y + (i ? gap / 2 : 0);
    y += (weights[i] / sum) * H;
    const y1 = y - (i < n - 1 ? gap / 2 : 0);
    if (y1 - y0 < 0.5) return;
    const color = c.color(d.name, d.color, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl(
      'path',
      { d: `M${cx - half(y0)} ${y0}H${cx + half(y0)}L${cx + half(y1)} ${y1}H${cx - half(y1)}Z`, fill: color },
      e,
    );
    const mid = (y0 + y1) / 2;
    if (y1 - y0 >= 14)
      centred(c, e, d.name, cx, mid, half(mid) * 1.6, {
        size: 12,
        weight: 700,
        fill: inkOn(color),
        lines: y1 - y0 > 34 ? 2 : 1,
      });
    grow(c, e, cx, mid, 'X', (n - 1 - i) * 120, 450);
    const rows: Row[] = [{ color, name: '', value: side(d) || d.name }];
    if (d.text) rows.push({ name: '', value: d.text });
    tips(c, e, d.name, rows);
    if (!labels) return;
    const edge = cx + half(mid);
    const lx = x0 + W + 14;
    svgEl('line', { x1: edge + 4, x2: lx - 4, y1: mid, y2: mid, stroke: c.theme.grid }, g);
    const two = d.text && y1 - y0 >= 30;
    if (side(d))
      text(c, lx, mid + (two ? -3 : 4), fit(side(d), labels - 14, 12, F), g, {
        size: 12,
        weight: 600,
        fill: c.theme.strong,
      });
    if (d.text && (two || !side(d)))
      text(c, lx, mid + (side(d) ? 12 : 4), fit(d.text, labels - 14, 11, F), g, { size: 11, fill: c.theme.muted });
  });
}

export const pyramid: ChartDefinition<PyramidSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name}${d.value !== undefined ? ` ${d.value}` : ''}`).join(', '),
  table: (s) => [['Level', 'Value', 'Text'], ...s.data.map((d) => [d.name, d.value ?? null, d.text ?? ''])],
};
