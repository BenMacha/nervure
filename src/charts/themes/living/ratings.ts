import { text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { RatingsSpec } from '../../../specs/themes-living.ts';
import { scaled } from '../../diagram/scaled.ts';
import { grow, series, tips } from '../../shared.ts';
import { BAD, clamp, FAIR, fin, GOOD, HIGH, label, nothing, num, pc, stars, sum, WATCH } from './kit.ts';

const GOLD = '#f2b01e';
const COLORS = [GOOD, FAIR, WATCH, HIGH, BAD];
const counts = (s: RatingsSpec) => [0, 1, 2, 3, 4].map((i) => Math.max(0, fin(s.counts?.[i])));
/** Average number of stars. */
export const average = (s: RatingsSpec): number => {
  const n = counts(s);
  const all = sum(n);
  return all ? sum(n.map((v, i) => v * (5 - i))) / all : 0;
};

function draw(c0: Ctx, s: RatingsSpec): void {
  const n = counts(s);
  const all = sum(n);
  if (!all) {
    nothing(c0);
    return;
  }
  const aspects = (s.aspects ?? []).filter((a) => Number.isFinite(a.value));
  const c = scaled(c0, 340, 150 + (aspects.length ? 20 + aspects.length * 22 : 0));
  const F = c.theme.font;
  const g = series(c);
  const avg = average(s);
  const topH = c.h - (aspects.length ? aspects.length * 22 + 20 : 0);
  // the average, its stars and the number of reviews
  const leftW = Math.min(170, c.w * 0.36);
  const cx = leftW / 2;
  const big = Math.min(54, topH * 0.36, leftW * 0.36);
  const cy = topH / 2;
  const fig = text(c, cx, cy, '', g, { anchor: 'middle', size: big, weight: 800, fill: c.theme.strong });
  fig.setAttribute('data-part', 'figure');
  c.count(0, avg, (v) => {
    fig.textContent = num(c, Math.round(v * 10) / 10, 1);
  });
  const k = Math.min(20, leftW / 6.2);
  stars(g, cx - (k * 5.5) / 2, cy + k * 0.9, k, avg, GOLD, c.theme.grid);
  label(c, cx, cy + k * 2.2 + 4, `${num(c, all)} reviews`, g, { anchor: 'middle', size: 12, fill: c.theme.muted });
  // one bar for each number of stars
  const L = leftW + 34;
  const R = c.w - 50;
  const most = Math.max(...n);
  const rh = Math.max(4, (topH - 16) / 5);
  n.forEach((v, i) => {
    const y = 8 + i * rh;
    const e = svgEl('g', { 'data-series': `${5 - i} stars` }, g);
    label(c, L - 10, y + rh / 2 + 4, `${5 - i} ★`, e, { anchor: 'end', size: 12, weight: 700, fill: c.theme.label });
    const bh = Math.min(14, rh * 0.6);
    svgEl(
      'rect',
      { x: L, y: y + (rh - bh) / 2, width: Math.max(1, R - L), height: bh, rx: bh / 2, fill: c.theme.grid },
      e,
    );
    const bar = svgEl(
      'rect',
      {
        x: L,
        y: y + (rh - bh) / 2,
        width: Math.max(0, ((R - L) * v) / (most || 1)),
        height: bh,
        rx: bh / 2,
        fill: COLORS[i],
      },
      e,
    );
    grow(c, bar, L, y, 'X', i * 70, 600);
    label(c, R + 6, y + rh / 2 + 4, pc(c, Math.round((v / all) * 100), 0), e, {
      size: 12,
      weight: 700,
      fill: c.theme.strong,
    });
    tips(c, e, `${5 - i} stars`, [
      { color: COLORS[i], name: 'Reviews', value: num(c, v) },
      { name: 'Share', value: pc(c, Math.round((v / all) * 1000) / 10) },
    ]);
  });
  if (!aspects.length) return;
  const y0 = topH + 14;
  const aw = Math.min(160, Math.max(...aspects.map((a) => textWidth(a.name, 12, F))) + 12);
  aspects.forEach((a, i) => {
    const y = y0 + i * 22;
    const v = clamp(a.value, 0, 5);
    const e = svgEl('g', { 'data-series': a.name }, g);
    label(c, 4, y + 12, fit(a.name, aw - 8, 12, F), e, { size: 12, fill: c.theme.label });
    const bw = Math.max(1, c.w - aw - 50);
    svgEl('rect', { x: aw, y: y + 4, width: bw, height: 8, rx: 4, fill: c.theme.grid }, e);
    const bar = svgEl('rect', { x: aw, y: y + 4, width: (bw * v) / 5, height: 8, rx: 4, fill: GOLD }, e);
    grow(c, bar, aw, y, 'X', 400 + i * 70, 500);
    label(c, c.w - 4, y + 12, `${num(c, v, 1)} / 5`, e, { anchor: 'end', size: 12, weight: 700, fill: c.theme.strong });
    tips(c, e, a.name, [{ color: GOLD, name: '', value: `${num(c, v, 1)} / 5` }]);
  });
}

export const ratings: ChartDefinition<RatingsSpec> = {
  draw,
  describe: (s) => {
    const all = sum(counts(s));
    if (!all) return 'Ratings, no review';
    return `${Math.round(average(s) * 10) / 10} stars out of 5 from ${all} reviews; ${Math.round((counts(s)[0] / all) * 100)} % gave 5 stars`;
  },
  table: (s) => [
    ['Stars', 'Reviews'],
    ...counts(s).map((v, i): Cell[] => [5 - i, v]),
    ...(s.aspects ?? []).map((a): Cell[] => [`${a.name} (out of 5)`, a.value]),
  ],
};
