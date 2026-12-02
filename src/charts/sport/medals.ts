import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { MedalsSpec } from '../../specs/sport.ts';
import { grow, series, tips } from '../shared.ts';
import { MEDAL } from './kit.ts';

type Row = MedalsSpec['data'][number];
const KINDS = ['gold', 'silver', 'bronze'] as const;
const count = (v: number) => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
const total = (d: Row) => KINDS.reduce((t, k) => t + count(d[k]), 0);
/** Gold first, then silver, then bronze; or the total first. */
export function table(data: Row[], sort: MedalsSpec['sort'] = 'gold'): Row[] {
  const by = (a: Row, b: Row) =>
    count(b.gold) - count(a.gold) || count(b.silver) - count(a.silver) || count(b.bronze) - count(a.bronze);
  return [...data].sort((a, b) =>
    sort === 'total' ? total(b) - total(a) || by(a, b) : by(a, b) || total(b) - total(a),
  );
}

function draw(c: Ctx, s: MedalsSpec): void {
  const list = table(s.data, s.sort).slice(0, s.top ?? 12);
  const n = list.length;
  if (!n) return;
  const F = c.theme.font;
  const bottom =
    c.h > 150
      ? legend(
          c,
          KINDS.map((k, i) => ({ name: `${k[0].toUpperCase()}${k.slice(1)}`, color: MEDAL[i] })),
        )
      : 0;
  const step = Math.min(34, (c.h - bottom - 4) / n);
  const size = Math.max(8, Math.min(12, step * 0.5));
  const nameW = Math.min(c.w * 0.3, 10 + Math.max(...list.map((d) => textWidth(d.name, size, F))));
  const L = 26 + nameW;
  const R = c.w - 8 - textWidth('000', size + 1, F);
  const most = Math.max(1, ...list.map(total));
  const g = series(c);
  list.forEach((d, i) => {
    const y = 2 + i * step;
    const mid = y + step / 2 + size * 0.36;
    const e = svgEl('g', { 'data-series': d.name }, g);
    if (i % 2) svgEl('rect', { x: 0, y, width: c.w, height: step, fill: c.theme.grid, 'fill-opacity': 0.3 }, e);
    const tie = i > 0 && KINDS.every((k) => count(list[i - 1][k]) === count(d[k]));
    text(c, 18, mid, tie ? '=' : String(i + 1), e, { anchor: 'end', size, weight: 700, fill: c.theme.muted });
    if (d.color) svgEl('rect', { x: 24, y: y + step * 0.3, width: 3, height: step * 0.4, fill: d.color }, e);
    text(c, 30, mid, fit(d.name, nameW - 6, size, F), e, { size, weight: 600, fill: c.theme.strong });
    let x = L;
    const h = Math.max(4, step * 0.6);
    const bar = svgEl('g', {}, e);
    KINDS.forEach((k, j) => {
      const v = count(d[k]);
      if (!v) return;
      const w = ((R - L) * v) / most;
      svgEl(
        'rect',
        {
          x: x + 0.5,
          y: y + (step - h) / 2,
          width: Math.max(0, w - 1),
          height: h,
          rx: Math.min(3, h / 3),
          fill: MEDAL[j],
        },
        bar,
      );
      if (w > textWidth(String(v), size - 1, F) + 6)
        text(c, x + w / 2, y + step / 2 + (size - 1) * 0.36, String(v), bar, {
          anchor: 'middle',
          size: size - 1,
          weight: 700,
          fill: '#ffffff',
        });
      x += w;
    });
    grow(c, bar, L, 0, 'X', 120 + i * 60, 600);
    text(c, c.w - 6, mid, String(total(d)), e, { anchor: 'end', size: size + 1, weight: 800, fill: c.theme.strong });
    tips(c, e, d.name, [
      ...KINDS.map((k, j) => ({ color: MEDAL[j], name: k, value: String(count(d[k])) })),
      { name: 'total', value: String(total(d)) },
    ]);
    if (s.onItemClick) clickable(e, d.name, () => s.onItemClick?.(d.name));
  });
}

export const medals: ChartDefinition<MedalsSpec> = {
  draw,
  describe: (s) =>
    table(s.data, s.sort)
      .slice(0, s.top ?? 12)
      .map((d, i) => `${i + 1} ${d.name}: ${count(d.gold)} gold, ${count(d.silver)} silver, ${count(d.bronze)} bronze`)
      .join('; '),
  table: (s) => [
    ['Rank', 'Name', 'Gold', 'Silver', 'Bronze', 'Total'],
    ...table(s.data, s.sort).map((d, i): Cell[] => [
      i + 1,
      d.name,
      count(d.gold),
      count(d.silver),
      count(d.bronze),
      total(d),
    ]),
  ],
};
