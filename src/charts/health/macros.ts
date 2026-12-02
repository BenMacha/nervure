import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { ringPath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { MacrosSpec } from '../../specs/health.ts';
import { counted, grow, percent, series, tips } from '../shared.ts';

/** Calories in a gram: 9 for fat, 7 for alcohol, 4 otherwise, unless the spec says. */
export const kcalOf = (d: MacrosSpec['data'][number]): number =>
  isNum(d.kcal) ? d.kcal : /fat|lipid/i.test(d.name) ? 9 : /alcohol/i.test(d.name) ? 7 : 4;
const valid = (s: MacrosSpec) => (s.data ?? []).filter((d) => isNum(d.grams) && d.grams >= 0);
const DEFAULT = ['#e8703a', '#4f9dde', '#e9b44c', '#7a5195', '#2a9d8f'];

function draw(c: Ctx, s: MacrosSpec): void {
  const list = valid(s).map((d, i) => ({
    ...d,
    color: c.color(d.name, d.color ?? DEFAULT[i % 5], i),
    energy: d.grams * kcalOf(d),
  }));
  const total = list.reduce((a, d) => a + d.energy, 0);
  if (!list.length) return;
  const F = c.theme.font;
  const wide = c.w >= 360 && c.w > c.h * 1.2;
  const side = wide ? Math.min(c.h - 8, c.w * 0.42) : Math.max(40, Math.min(c.w - 16, c.h * 0.45));
  const rowH = wide
    ? Math.min(40, (c.h - 8) / list.length)
    : Math.max(24, Math.min(40, (c.h - side - 16) / list.length));
  const R = side / 2;
  const cx = wide ? 8 + R : c.w / 2;
  const cy = wide ? c.h / 2 : 4 + R;
  const r0 = R * 0.68;
  const g = series(c);
  let a = 0;
  list.forEach((d, i) => {
    if (!total || d.energy <= 0) return;
    const share = (d.energy / total) * Math.PI * 2;
    const e = svgEl(
      'path',
      { d: ringPath(cx, cy, r0, R, a + 0.01, a + share - 0.01), fill: d.color, 'data-series': d.name },
      g,
    );
    grow(c, e, cx, cy, '', i * 120, 600);
    tips(c, e, d.name, [
      { color: d.color, name: `${c.fmt(d.grams)} g`, value: `${c.fmt(Math.round(d.energy))} kcal` },
      { name: `${percent(c, d.energy, total)} of the calories` },
    ]);
    a += share;
  });
  if (!total)
    svgEl('circle', { cx, cy, r: (R + r0) / 2, fill: 'none', stroke: c.theme.grid, 'stroke-width': R - r0 }, g);
  const size = Math.max(11, Math.min(26, r0 * 0.42));
  const big = text(c, cx, cy + (isNum(s.goal) ? 0 : size * 0.35), '', g, {
    anchor: 'middle',
    size,
    weight: 700,
    fill: c.theme.strong,
  });
  counted(c, big, Math.round(total));
  if (r0 > 26)
    text(
      c,
      cx,
      cy + size * 0.35 + 13,
      fit(
        isNum(s.goal)
          ? textWidth(`of ${c.fmt(s.goal)} kcal`, 11, F) <= r0 * 1.7
            ? `of ${c.fmt(s.goal)} kcal`
            : `/ ${c.fmt(s.goal)}`
          : 'kcal',
        r0 * 1.7,
        11,
        F,
      ),
      g,
      {
        anchor: 'middle',
        size: 11,
        fill: c.theme.muted,
      },
    );
  // One bar for each nutrient: grams against the goal.
  const x0 = wide ? cx + R + 24 : 10;
  const x1 = c.w - 10;
  const y0 = wide ? c.h / 2 - (list.length * rowH) / 2 : cy + R + 12;
  list.forEach((d, i) => {
    const y = y0 + i * rowH + 14;
    text(c, x0, y, fit(d.name, (x1 - x0) * 0.5, 12, F), g, { size: 12, weight: 600 });
    const amount = isNum(d.goal) && d.goal > 0 ? `${c.fmt(d.grams)} / ${c.fmt(d.goal)} g` : `${c.fmt(d.grams)} g`;
    text(c, x1, y, amount, g, { anchor: 'end', size: 12, fill: c.theme.label });
    svgEl('rect', { x: x0, y: y + 7, width: x1 - x0, height: 7, rx: 3.5, fill: c.theme.grid }, g);
    const share = isNum(d.goal) && d.goal > 0 ? d.grams / d.goal : total ? d.energy / total : 0;
    const e = svgEl(
      'rect',
      { x: x0, y: y + 7, width: Math.max(0, Math.min(1, share)) * (x1 - x0), height: 7, rx: 3.5, fill: d.color },
      g,
    );
    grow(c, e, x0, y + 10, 'X', 300 + i * 120);
    if (share > 1) svgEl('rect', { x: x1 - 3, y: y + 4, width: 3, height: 13, rx: 1.5, fill: c.theme.strong }, g);
    tips(c, e, d.name, [{ color: d.color, name: '', value: amount }]);
  });
}

export const macros: ChartDefinition<MacrosSpec> = {
  draw,
  describe: (s) => {
    const list = valid(s);
    const total = list.reduce((a, d) => a + d.grams * kcalOf(d), 0);
    return `${Math.round(total)} kcal: ${list.map((d) => `${d.name} ${d.grams} g`).join(', ')}`;
  },
  table: (s) => [
    ['Nutrient', 'Grams', 'Goal', 'kcal'],
    ...valid(s).map((d): Cell[] => [d.name, d.grams, d.goal ?? null, Math.round(d.grams * kcalOf(d))]),
  ],
};
