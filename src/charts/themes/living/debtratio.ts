import { text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import { polar, ringPath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { DebtRatioSpec } from '../../../specs/themes-living.ts';
import { scaled } from '../../diagram/scaled.ts';
import { grow, series, tips } from '../../shared.ts';
import { BAD, clamp, fin, GOOD, label, pc, sum, WATCH } from './kit.ts';

const TOP = 60;
const charges = (s: DebtRatioSpec) => (s.charges ?? []).filter((d) => fin(d.value) > 0);
/** Charges over income, in %. */
export const ratioOf = (s: DebtRatioSpec): number =>
  fin(s.income) > 0 ? (sum(charges(s).map((d) => d.value)) / s.income) * 100 : 0;
const limits = (s: DebtRatioSpec) => {
  const limit = clamp(fin(s.limit, 35), 1, TOP);
  return { limit, warn: clamp(fin(s.warn, 33), 0, limit) };
};

function draw(c0: Ctx, s: DebtRatioSpec): void {
  const c = scaled(c0, 300, 230);
  const g = series(c);
  const ratio = ratioOf(s);
  const { limit, warn } = limits(s);
  const list = charges(s);
  const income = Math.max(0, fin(s.income));
  const barZone = c.h >= 200 ? 64 : 0;
  const r = Math.max(20, Math.min(c.w / 2 - 50, c.h - barZone - 56));
  const cx = c.w / 2;
  const cy = 26 + r;
  const a = (v: number) => -Math.PI / 2 + Math.PI * clamp(v / TOP, 0, 1);
  const w = r * 0.26;
  const bands: [number, number, string, string][] = [
    [0, warn, GOOD, `Under ${pc(c, warn, 0)}`],
    [warn, limit, WATCH, `${pc(c, warn, 0)} to ${pc(c, limit, 0)}`],
    [limit, TOP, BAD, `Over ${pc(c, limit, 0)}`],
  ];
  bands.forEach(([from, to, color, name]) => {
    if (to <= from) return;
    const e = svgEl('path', { d: ringPath(cx, cy, r - w, r, a(from), a(to)), fill: color, 'data-series': name }, g);
    tips(c, e, name, [{ color, name: '', value: 'debt ratio' }]);
  });
  // the limit, marked and named
  const [lx1, ly1] = polar(cx, cy, r - w - 4, a(limit));
  const [lx2, ly2] = polar(cx, cy, r + 6, a(limit));
  svgEl('line', { x1: lx1, y1: ly1, x2: lx2, y2: ly2, stroke: c.theme.strong, 'stroke-width': 2 }, g);
  const [tx, ty] = polar(cx, cy, r + 16, a(limit));
  label(c, tx, ty, `limit ${pc(c, limit, 0)}`, g, {
    anchor: tx >= cx ? 'start' : 'end',
    size: 11,
    weight: 700,
    fill: c.theme.strong,
  });
  for (const v of [0, TOP]) {
    const [x, y] = polar(cx, cy, r - w / 2, a(v));
    label(c, x, y + 16, pc(c, v, 0), g, { anchor: 'middle', size: 10, fill: c.theme.muted });
  }
  const color = ratio > limit ? BAD : ratio > warn ? WATCH : GOOD;
  // a pointer on the band, at the ratio
  const needle = svgEl('g', { 'data-part': 'needle' }, g);
  const k = Math.max(7, w * 0.45);
  svgEl(
    'path',
    { d: `M${cx} ${cy - r + w + 2}L${cx - k * 0.7} ${cy - r + w + 2 + k}H${cx + k * 0.7}Z`, fill: c.theme.strong },
    needle,
  );
  svgEl('rect', { x: cx - 1.5, y: cy - r - 3, width: 3, height: w + 5, rx: 1.5, fill: c.theme.strong }, needle);
  const deg = (a(ratio) * 180) / Math.PI;
  if (c.anim) {
    needle.style.transformOrigin = `${cx}px ${cy}px`;
    needle.style.transform = `rotate(${deg}deg)`;
    c.animate(needle, [{ transform: 'rotate(-90deg)' }, { transform: `rotate(${deg}deg)` }], 1100);
  } else needle.setAttribute('transform', `rotate(${deg.toFixed(1)} ${cx} ${cy})`);
  const fig = text(c, cx, cy - 4, '', g, {
    anchor: 'middle',
    size: Math.max(14, Math.min(48, r * 0.36)),
    weight: 800,
    fill: color,
  });
  fig.setAttribute('data-part', 'figure');
  c.count(0, ratio, (v) => {
    fig.textContent = pc(c, Math.round(v * 10) / 10);
  });
  tips(c, needle, 'Debt ratio', [
    { color, name: '', value: pc(c, Math.round(ratio * 10) / 10) },
    { name: 'Charges', value: c.fmt(sum(list.map((d) => d.value))) },
    { name: 'Income', value: c.fmt(income) },
  ]);
  if (!barZone || !income) return;
  // the income, cut into the charges and what is left to live on
  const y = cy + 22;
  const L = 8;
  const W = c.w - 16;
  let x = L;
  const left = Math.max(0, income - sum(list.map((d) => d.value)));
  const parts = [
    ...list.map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) })),
    { name: 'Left to live on', value: left, color: c.theme.grid },
  ];
  const all = Math.max(income, sum(parts.map((d) => d.value)));
  parts.forEach((d, i) => {
    if (d.value <= 0) return;
    const bw = (W * d.value) / all;
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl('rect', { x: x + 0.5, y, width: Math.max(0.5, bw - 1), height: 16, rx: 3, fill: d.color }, e);
    const t = fit(d.name, bw - 4, 10, c.theme.font);
    if (bw > 30 && t.length > 2) label(c, x + 3, y + 30, t, e, { size: 10, fill: c.theme.label });
    grow(c, e, L, y, 'X', 300 + i * 60, 400);
    tips(c, e, d.name, [
      { color: d.color, name: '', value: c.fmt(d.value) },
      { name: 'Of income', value: pc(c, Math.round((d.value / (income || 1)) * 1000) / 10) },
    ]);
    x += bw;
  });
  const note = 'An example rule, not advice';
  if (textWidth(note, 10, c.theme.font) < W)
    text(c, c.w / 2, c.h - 4, note, g, { anchor: 'middle', size: 10, fill: c.theme.muted });
}

export const debtratio: ChartDefinition<DebtRatioSpec> = {
  draw,
  describe: (s) => {
    const r = ratioOf(s);
    const { limit } = limits(s);
    return `Debt ratio ${Math.round(r * 10) / 10} %, ${r > limit ? 'over' : 'within'} the ${limit} % limit`;
  },
  table: (s) => [
    ['Item', 'Monthly', 'Of income %'],
    ['Income', fin(s.income), 100],
    ...charges(s).map((d): Cell[] => [d.name, d.value, Math.round((d.value / (fin(s.income) || 1)) * 1000) / 10]),
    ['Debt ratio', null, Math.round(ratioOf(s) * 10) / 10],
  ],
};
