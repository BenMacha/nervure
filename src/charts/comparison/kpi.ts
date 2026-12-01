import { gradient, isNum, text, type Ctx } from '../../core/context.ts';
import { arrowPath, BAD, compareFigures, GOOD, inWords, type Compared, type Comparison } from '../../core/compare.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { areaPath, curvePath } from '../../core/path.ts';
import { linear } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { KpiSpec } from '../../specs/comparison.ts';
import { appear, counted, series, trace } from '../shared.ts';

const comparisons = (s: KpiSpec): Comparison[] => [
  ...(s.previous !== undefined ? [{ value: s.previous, lowerIsBetter: s.lowerIsBetter }] : []),
  ...[s.compare ?? []].flat().map((k) => ({ lowerIsBetter: s.lowerIsBetter, ...k })),
];

/** An arrow, how much, and compared with what. Returns the width used. */
function drawDelta(c: Ctx, s: KpiSpec, d: Compared, x: number, y: number, index: number, parent: Element): number {
  const color = d.good === null ? c.theme.muted : d.good ? (s.up ?? GOOD) : (s.down ?? BAD);
  const e = svgEl(
    'g',
    { transform: `translate(${x} ${y})`, 'data-part': 'delta', 'data-direction': d.direction },
    parent,
  );
  const arrow = svgEl(
    'path',
    { d: arrowPath(d.direction), fill: color },
    svgEl('g', { transform: 'translate(0 -10)' }, e),
  );
  text(c, 15, 0, d.text, e, { size: 13, weight: 600, fill: color });
  const amount = 15 + textWidth(d.text, 13, c.theme.font) * 1.06;
  const label = d.label ? fit(d.label, Math.max(0, c.w - x - amount - 8), 12, c.theme.font) : '';
  if (label) text(c, amount + 6, 0, label, e, { size: 12, fill: c.theme.muted });
  appear(c, e, 500 + index * 120, 300);
  if (c.anim) {
    const away = d.direction === 'up' ? 8 : d.direction === 'down' ? -8 : 0;
    const frames = [
      { transform: `translateY(${away}px)` },
      { transform: 'translateY(0)', offset: 0.6 },
      { transform: 'translateY(-2px)', offset: 0.8 },
      { transform: 'none' },
    ];
    c.animate(arrow, frames, 700, 500 + index * 120, 'ease-out');
  }
  return amount + (label ? 6 + textWidth(label, 12, c.theme.font) : 0) + 18;
}

function draw(c: Ctx, s: KpiSpec): void {
  const F = c.theme.font;
  const unit = s.unit ?? '';
  const value = `${c.fmt(s.value)}${unit}`;
  const big = Math.max(18, Math.min(46, c.h * 0.3, (c.w - 12) / Math.max(1, value.length * 0.58)));
  const color = c.color(s.label, s.color, 0);
  const g = series(c);
  text(c, 0, 16, fit(s.label, c.w, 13, F), g, { size: 13, fill: c.theme.muted });
  const figure = text(c, 0, 24 + big, '', g, { size: big, weight: 700, fill: c.theme.strong });
  figure.style.fontVariantNumeric = 'tabular-nums';
  counted(c, figure, s.value, unit, s.from);
  let y = 24 + big;
  let x = 0;
  comparisons(s).forEach((k, i) => {
    const d = compareFigures(s.value, k, (v) => `${c.fmt(v)}${unit}`, c.locale);
    const wide = 15 + textWidth(`${d.text} ${d.label}`, 13, F) + 18;
    // A comparison that does not fit beside the others goes under them.
    if (i === 0 || x + wide > c.w) {
      x = 0;
      y += 22;
    }
    x += drawDelta(c, s, d, x, y, i, g);
  });
  drawTrend(c, s, y, color, g);
}

function drawTrend(c: Ctx, s: KpiSpec, y: number, color: string, g: SVGGElement): void {
  const trend = s.trend?.filter(isNum) ?? [];
  if (trend.length < 2 || c.h - y < 26) return;
  const lo = Math.min(...trend);
  const hi = Math.max(...trend);
  const Y = linear({ min: lo, max: hi === lo ? lo + 1 : hi, ticks: [] }, c.h - 4, y + 12);
  const points = trend.map((v, i): [number, number] => [2 + ((c.w - 4) * i) / (trend.length - 1), Y(v)]);
  const floor = points.map(([px]): [number, number] => [px, c.h]);
  svgEl('path', { d: areaPath(points, floor, 'smooth'), fill: gradient(c, color, 0.25, 0.02) }, g);
  trace(c, svgEl('path', { d: curvePath(points, 'smooth'), fill: 'none', stroke: color, 'stroke-width': 2 }, g));
}

export const kpi: ChartDefinition<KpiSpec> = {
  draw,
  describe: (s) =>
    [
      `${s.label} ${s.value}${s.unit ?? ''}`,
      ...comparisons(s).map((k) => inWords(compareFigures(s.value, k, String))),
    ].join(', '),
  table: (s) => [
    ['Label', 'Value'],
    [s.label, s.value],
    ...comparisons(s).map((k) => [k.label ?? 'Previous', k.value]),
  ],
};
