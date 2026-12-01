import { inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, wrap } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { SwotSpec } from '../../specs/diagram.ts';
import { appear, grow, series, tips } from '../shared.ts';

const COLORS = ['#2a9d8f', '#e9a23b', '#4f7fd1', '#d1495b'];
const TITLES = ['Strengths', 'Weaknesses', 'Opportunities', 'Threats'];
const lists = (s: SwotSpec) => [s.strengths, s.weaknesses, s.opportunities, s.threats].map((l) => l ?? []);

/** Four boxes: what helps and what harms, inside and outside. */
function draw(c: Ctx, s: SwotSpec): void {
  const F = c.theme.font;
  const gap = Math.min(10, c.w / 40);
  const w = (c.w - gap) / 2;
  const h = (c.h - gap) / 2;
  const head = Math.min(34, Math.max(18, h * 0.2));
  const size = c.w < 420 ? 11 : 12;
  const g = series(c);
  lists(s).forEach((items, i) => {
    const title = s.labels?.[i] ?? TITLES[i];
    const color = c.color(title, COLORS[i], i);
    const x = (i % 2) * (w + gap);
    const y = Math.floor(i / 2) * (h + gap);
    const e = svgEl('g', { 'data-series': title }, g);
    svgEl(
      'rect',
      { x, y, width: w, height: h, rx: 8, fill: color, 'fill-opacity': 0.08, stroke: color, 'stroke-opacity': 0.5 },
      e,
    );
    svgEl(
      'path',
      {
        d: `M${x} ${y + head}V${y + 8}Q${x} ${y} ${x + 8} ${y}H${x + w - 8}Q${x + w} ${y} ${x + w} ${y + 8}V${y + head}Z`,
        fill: color,
      },
      e,
    );
    const letter = head >= 24 && w > 120;
    if (letter)
      text(c, x + 10, y + head / 2 + 7, title[0], e, { size: 20, weight: 800, fill: inkOn(color) }).setAttribute(
        'opacity',
        '0.55',
      );
    text(c, x + (letter ? 38 : 8), y + head / 2 + 4.5, fit(title, w - (letter ? 46 : 16), 13, F), e, {
      size: 13,
      weight: 700,
      fill: inkOn(color),
    });
    grow(c, e, x + w / 2, y + h / 2, '', i * 120, 400);
    // Items one under the other, on two lines when needed; what does not fit is counted.
    const line = size * 1.3;
    let at = y + head + 8 + size;
    let shown = 0;
    for (const item of items) {
      const parts = wrap(item, w - 28, size, F, 2);
      if (at + (parts.length - 1) * line > y + h - 6 - (shown < items.length - 1 ? line : 0)) break;
      const row = svgEl('g', { 'data-item': item }, e);
      svgEl('circle', { cx: x + 12, cy: at - size * 0.35, r: 2.5, fill: color }, row);
      parts.forEach((p, k) => text(c, x + 20, at + k * line, p, row, { size, fill: c.theme.strong }));
      appear(c, row, 300 + i * 120 + shown * 50);
      tips(c, row, title, [{ color, name: '', value: item }]);
      at += parts.length * line + 3;
      shown++;
    }
    if (shown < items.length)
      text(c, x + 20, Math.min(at, y + h - 6), `+${items.length - shown}`, e, {
        size: 11,
        weight: 600,
        fill: c.theme.muted,
      });
  });
}

export const swot: ChartDefinition<SwotSpec> = {
  draw,
  describe: (s) =>
    lists(s)
      .map((l, i) => `${s.labels?.[i] ?? TITLES[i]}: ${l.join(', ')}`)
      .join('; '),
  table: (s) => [['Box', 'Item'], ...lists(s).flatMap((l, i) => l.map((x) => [s.labels?.[i] ?? TITLES[i], x]))],
};
