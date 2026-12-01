import { hover, legend, SIZE, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { labelStride, linear, niceDomain } from '../../core/scale.ts';
import type { DepthOrder, DepthSpec } from '../../specs/finance.ts';
import { grow, row, series } from '../shared.ts';
import { DOWN, UP } from './prices.ts';

/** Orders from the best price outwards, each with the size waiting at its price or better. */
export function cumulate(orders: DepthOrder[], bids: boolean): { price: number; total: number }[] {
  let total = 0;
  return orders
    .filter((o) => Number.isFinite(o.price) && Number.isFinite(o.size) && o.size > 0)
    .sort((a, b) => (bids ? b.price - a.price : a.price - b.price))
    .map((o) => ({ price: o.price, total: (total += o.size) }));
}

function draw(c: Ctx, s: DepthSpec): void {
  const up = s.up ?? UP;
  const down = s.down ?? DOWN;
  const bids = cumulate(s.bids ?? [], true);
  const asks = cumulate(s.asks ?? [], false);
  const bottom = legend(c, [
    { name: 'Bids', color: up },
    { name: 'Asks', color: down },
  ]);
  if (!bids.length && !asks.length) return;
  const prices = [...bids, ...asks].map((o) => o.price);
  const xd = niceDomain(prices, { count: Math.max(2, Math.floor(c.w / 110)) });
  const yd = niceDomain(
    [...bids, ...asks].map((o) => o.total),
    { zero: true, count: ticksFor(c) },
  );
  const F = c.theme.font;
  const L = 12 + Math.max(0, ...yd.ticks.map((t) => textWidth(c.fmt(t), SIZE, F)));
  const R = c.w - 10;
  const T = 18;
  const B = Math.max(T + 1, c.h - bottom - 26);
  const x = linear(xd, L, R);
  const y = linear(yd, B, T);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  yd.ticks.forEach((t) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    text(c, L - 8, y(t) + 4, c.fmt(t), back, { anchor: 'end' });
  });
  const every = labelStride(
    xd.ticks.length,
    R - L,
    14 + Math.max(0, ...xd.ticks.map((t) => textWidth(c.fmt(t), SIZE, F))),
  );
  xd.ticks.forEach((t, i) => {
    const w = textWidth(c.fmt(t), SIZE, F) / 2 + 2;
    if (i % every === 0) text(c, Math.max(w, Math.min(c.w - w, x(t))), B + 18, c.fmt(t), back, { anchor: 'middle' });
  });
  const bestBid = bids[0]?.price;
  const bestAsk = asks[0]?.price;
  const mid = bestBid !== undefined && bestAsk !== undefined ? (bestBid + bestAsk) / 2 : (bestBid ?? bestAsk);
  const g = series(c);
  // steps: the total holds from an order to the next one, away from the middle
  const side = (list: { price: number; total: number }[], color: string, name: string, k: number, end: number) => {
    if (!list.length) return;
    let d = `M${x(list[0].price)} ${B}`;
    list.forEach((o, i) => {
      d += `V${y(o.total)}`;
      const next = list[i + 1];
      d += `H${x(next ? next.price : end)}`;
    });
    const e = svgEl('g', { 'data-series': name }, g);
    svgEl('path', { d: `${d}V${B}H${x(list[0].price)}Z`, fill: color, 'fill-opacity': 0.22 }, e);
    svgEl('path', { d, fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round' }, e);
    grow(c, e, x(list[0].price), B, 'X', k * 120, 700);
  };
  side(bids, up, 'Bids', 0, xd.min);
  side(asks, down, 'Asks', 1, xd.max);
  const mx = x(mid);
  svgEl(
    'line',
    { x1: mx, x2: mx, y1: T - 6, y2: B, stroke: c.theme.muted, 'stroke-dasharray': '4 4', 'pointer-events': 'none' },
    c.svg,
  );
  const label = `${c.fmt(mid)}${bestBid !== undefined && bestAsk !== undefined ? ` · spread ${c.fmt(bestAsk - bestBid)}` : ''}`;
  const lw = textWidth(label, 11, F);
  text(c, Math.max(L + lw / 2, Math.min(R - lw / 2, mx)), T - 8, label, c.svg, {
    anchor: 'middle',
    size: 11,
    fill: c.theme.strong,
    weight: 600,
  });
  const at = (list: { price: number; total: number }[], p: number, isBid: boolean) =>
    list.filter((o) => (isBid ? o.price >= p : o.price <= p)).at(-1)?.total ?? 0;
  const zone = svgEl(
    'rect',
    { x: L, y: T, width: Math.max(1, R - L), height: Math.max(1, B - T), fill: 'transparent', 'data-part': 'hover' },
    c.svg,
  );
  hover(c, zone, (px, py) => {
    const p = xd.min + ((px - L) / (R - L || 1)) * (xd.max - xd.min);
    const isBid = p <= mid;
    const total = at(isBid ? bids : asks, p, isBid);
    c.tip(px, py, c.fmt(p), [row(c, isBid ? up : down, isBid ? 'Bids at or above' : 'Asks at or below', total)]);
  });
}

export const depth: ChartDefinition<DepthSpec> = {
  draw,
  describe: (s) => {
    const b = cumulate(s.bids ?? [], true)[0]?.price;
    const a = cumulate(s.asks ?? [], false)[0]?.price;
    return `Market depth, ${s.bids?.length ?? 0} bids, ${s.asks?.length ?? 0} asks${b !== undefined && a !== undefined ? `, best bid ${b}, best ask ${a}` : ''}`;
  },
  table: (s) => [
    ['Side', 'Price', 'Size'],
    ...(s.bids ?? []).map((o) => ['Bid', o.price, o.size]),
    ...(s.asks ?? []).map((o) => ['Ask', o.price, o.size]),
  ],
};
