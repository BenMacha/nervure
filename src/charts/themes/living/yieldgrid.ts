import { inkOn, text, type Ctx } from '../../../core/context.ts';
import { svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { YieldGridSpec } from '../../../specs/themes-living.ts';
import { appear, series, tips } from '../../shared.ts';
import { ramp } from '../../3d/space.ts';
import { BAD, clamp, fin, FAIR, GOOD, nothing, num, pc, WATCH } from './kit.ts';

const RAMP = [BAD, WATCH, FAIR, GOOD, '#1f7a6f'];
const lists = (s: YieldGridSpec) => ({
  prices: (s.prices ?? []).filter((v) => Number.isFinite(v) && v > 0),
  rents: (s.rents ?? []).filter((v) => Number.isFinite(v) && v >= 0),
});
/** Yearly yield in %: twelve rents, less the charges, over the price. */
export const yieldOf = (s: YieldGridSpec, price: number, rent: number): number =>
  ((rent * 12 * (1 - clamp(fin(s.charges), 0, 0.95))) / (price || 1)) * 100;

function draw(c: Ctx, s: YieldGridSpec): void {
  const { prices, rents } = lists(s);
  if (!prices.length || !rents.length) {
    nothing(c);
    return;
  }
  const F = c.theme.font;
  const all = prices.flatMap((p) => rents.map((r) => yieldOf(s, p, r)));
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const head = c.h >= 120 ? 34 : 4;
  const L = c.w >= 200 ? 14 + Math.max(...rents.map((r) => textWidth(c.fmt(r), 12, F))) : 4;
  const R = c.w - 4;
  const B = c.h - 4;
  const cw = Math.max(1, (R - L) / prices.length);
  const ch = Math.max(1, (B - head) / rents.length);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  if (head > 10) {
    text(c, 4, 12, `${s.charges ? 'Net' : 'Gross'} yield by price (across) and monthly rent (down)`, back, {
      size: 11,
      fill: c.theme.muted,
    });
    prices.forEach((p, j) => {
      const t = c.fmt(p);
      const size = textWidth(t, 11, F) < cw - 2 ? 11 : 9;
      if (textWidth(t, size, F) < cw)
        text(c, L + (j + 0.5) * cw, head - 6, t, back, { anchor: 'middle', size, weight: 600 });
    });
  }
  if (L > 4)
    rents.forEach((r, i) =>
      text(c, L - 8, head + (i + 0.5) * ch + 4, c.fmt(r), back, { anchor: 'end', size: 12, weight: 600 }),
    );
  const g = series(c);
  const target = s.target;
  const mark = s.mark;
  const near = (list: number[], v: number) =>
    list.reduce((b, x, k) => (Math.abs(x - v) < Math.abs(list[b] - v) ? k : b), 0);
  const mj = mark ? near(prices, mark.price) : -1;
  const mi = mark ? near(rents, mark.rent) : -1;
  rents.forEach((r, i) =>
    prices.forEach((p, j) => {
      const v = yieldOf(s, p, r);
      const color = ramp(RAMP, (v - lo) / (hi - lo || 1));
      const x = L + j * cw;
      const y = head + i * ch;
      const e = svgEl('g', { 'data-series': c.fmt(p) }, g);
      svgEl(
        'rect',
        {
          x: x + 1,
          y: y + 1,
          width: Math.max(0.5, cw - 2),
          height: Math.max(0.5, ch - 2),
          rx: Math.min(4, cw / 6),
          fill: color,
        },
        e,
      );
      const t = pc(c, Math.round(v * 10) / 10);
      const size = Math.min(13, ch * 0.5);
      if (textWidth(t, size, F) < cw - 4 && ch >= 12) {
        const strong = target != null && v >= target;
        const w = text(c, x + cw / 2, y + ch / 2 + size * 0.36, t, e, {
          anchor: 'middle',
          size,
          weight: strong ? 800 : 400,
          fill: inkOn(color),
        });
        w.setAttribute('pointer-events', 'none');
      }
      appear(c, e, (i + j) * 25, 300);
      tips(c, e, `${c.fmt(p)} at ${c.fmt(r)} a month`, [
        { color, name: s.charges ? 'Net yield' : 'Gross yield', value: t },
        { name: 'Rent a year', value: c.fmt(r * 12) },
        ...(target != null
          ? [{ name: 'Target', value: v >= target ? 'reached' : `${num(c, target - v, 1)} points short` }]
          : []),
      ]);
    }),
  );
  if (mark && mi >= 0 && mj >= 0) {
    const e = svgEl(
      'rect',
      {
        x: L + mj * cw,
        y: head + mi * ch,
        width: Math.max(1, cw),
        height: Math.max(1, ch),
        rx: Math.min(5, cw / 5),
        fill: 'none',
        stroke: c.theme.strong,
        'stroke-width': 3,
        'data-part': 'mark',
      },
      g,
    );
    e.setAttribute('pointer-events', 'none');
  }
}

export const yieldgrid: ChartDefinition<YieldGridSpec> = {
  draw,
  describe: (s) => {
    const { prices, rents } = lists(s);
    if (!prices.length || !rents.length) return 'Rental yield grid, no data';
    const all = prices.flatMap((p) => rents.map((r) => yieldOf(s, p, r)));
    const m = s.mark
      ? `; the home studied yields ${Math.round(yieldOf(s, s.mark.price, s.mark.rent) * 10) / 10} %`
      : '';
    return `Rental yield from ${Math.round(Math.min(...all) * 10) / 10} to ${Math.round(Math.max(...all) * 10) / 10} % for ${prices.length} prices and ${rents.length} rents${m}`;
  },
  table: (s) => {
    const { prices, rents } = lists(s);
    return [
      ['Rent \\ Price', ...prices],
      ...rents.map((r): Cell[] => [r, ...prices.map((p) => Math.round(yieldOf(s, p, r) * 100) / 100)]),
    ];
  },
};
