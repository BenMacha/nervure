import { legend, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl } from '../../../core/dom.ts';
import { areaPath, linePath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { StockLevelSpec } from '../../../specs/themes-living.ts';
import { appear, series, tips, trace } from '../../shared.ts';
import { band, plot, rule, scrub } from '../../health/kit.ts';
import { BAD, BLUE, day, dayName, dayTicks, fin, nothing, num, VIOLET, WATCH } from './kit.ts';

const points = (s: StockLevelSpec) =>
  (s.data ?? [])
    .map((d) => ({ t: day(d.date), stock: d.stock }))
    .filter((d): d is { t: number; stock: number } => d.t !== null && Number.isFinite(d.stock))
    .sort((a, b) => a.t - b.t);
const orders = (s: StockLevelSpec) =>
  (s.orders ?? [])
    .map((o) => ({ placed: day(o.placed), received: day(o.received), quantity: fin(o.quantity) }))
    .filter((o): o is { placed: number; received: number | null; quantity: number } => o.placed !== null);

function draw(c: Ctx, s: StockLevelSpec): void {
  const pts = points(s);
  if (!pts.length) {
    nothing(c);
    return;
  }
  const unit = s.unit ?? 'units';
  const STOCK = 'Stock';
  const REORDER = 'Reorder point';
  const SAFETY = 'Safety stock';
  const ORDERS = 'Orders';
  const reorder = fin(s.reorder);
  const safety = s.safety != null && Number.isFinite(s.safety) ? s.safety : undefined;
  const roomy = c.w >= 240 && c.h >= 150;
  const list = orders(s);
  const bottom = roomy
    ? legend(c, [
        { name: STOCK, color: BLUE },
        { name: REORDER, color: WATCH },
        ...(safety != null ? [{ name: SAFETY, color: BAD }] : []),
        ...(list.length ? [{ name: ORDERS, color: VIOLET }] : []),
      ])
    : 0;
  const head = roomy ? 22 : 0;
  const t0 = pts[0].t;
  const t1 = Math.max(t0 + 1, pts.at(-1)!.t);
  const xd = { min: t0, max: t1, ticks: dayTicks(t0, t1, c.w - 60) };
  const yd = niceDomain([0, ...pts.map((d) => d.stock), reorder, s.max ?? 0], {
    zero: true,
    count: Math.max(2, Math.floor(c.h / 60)),
  });
  const p = plot(c, xd, yd, { x: (v) => dayName(c, v), top: head + 4, bottom });
  if (safety != null && safety > 0) band(c, p, 0, safety, BAD, roomy ? SAFETY : '', 0.12);
  if (s.max != null && Number.isFinite(s.max)) rule(c, p, s.max, c.theme.muted, roomy ? 'Room' : '');
  const g = series(c);
  const xs = pts.map((d) => p.x(d.t));
  const top = pts.map((d, i): [number, number] => [xs[i], p.y(Math.max(0, d.stock))]);
  const area = svgEl(
    'path',
    {
      d: areaPath(
        top,
        xs.map((x): [number, number] => [x, p.y(0)]),
      ),
      fill: BLUE,
      'fill-opacity': 0.2,
      'data-series': STOCK,
    },
    g,
  );
  appear(c, area, 200, 600);
  const line = svgEl(
    'path',
    {
      d: linePath(top),
      fill: 'none',
      stroke: BLUE,
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
      'data-series': STOCK,
    },
    g,
  );
  trace(c, line);
  rule(c, p, reorder, WATCH, roomy ? REORDER : '');
  // days without stock
  const out = pts.filter((d) => d.stock <= 0);
  const step = (p.R - p.L) / Math.max(1, t1 - t0);
  for (const d of out)
    svgEl(
      'rect',
      {
        x: p.x(d.t) - Math.max(1, step / 2),
        y: p.y(0) - 5,
        width: Math.max(2, step),
        height: 5,
        fill: BAD,
        'data-part': 'stockout',
      },
      g,
    );
  // orders: placed (a dot on the reorder line), received (the jump), the wait between
  list.forEach((o, i) => {
    const e = svgEl('g', { 'data-part': 'order', 'data-series': ORDERS }, g);
    const x0 = p.x(Math.max(t0, Math.min(t1, o.placed)));
    const y = Math.max(p.T + 6, p.y(reorder) - 14 - (i % 2) * 12);
    if (o.received != null) {
      const x1 = p.x(Math.max(t0, Math.min(t1, o.received)));
      svgEl('path', { d: `M${x0} ${y + 4}V${y}H${x1}V${y + 4}`, fill: 'none', stroke: VIOLET, 'stroke-width': 1.5 }, e);
      svgEl(
        'path',
        { d: `M${x1} ${p.B - 2}V${p.T + 4}`, stroke: VIOLET, 'stroke-width': 1, 'stroke-dasharray': '2 3' },
        e,
      );
      if (roomy && x1 - x0 > 30)
        text(c, (x0 + x1) / 2, y - 4, `${num(c, o.received - o.placed)} d`, e, {
          anchor: 'middle',
          size: 10,
          weight: 700,
          fill: VIOLET,
        });
    }
    svgEl('circle', { cx: x0, cy: y + 4, r: 4, fill: VIOLET, stroke: c.theme.surface, 'stroke-width': 1.5 }, e);
    svgEl(
      'rect',
      {
        x: x0 - 6,
        y: y - 10,
        width: Math.max(12, (o.received != null ? p.x(Math.min(t1, o.received)) - x0 : 0) + 12),
        height: 20,
        fill: 'transparent',
      },
      e,
    );
    appear(c, e, 500 + i * 80, 300);
    tips(c, e, `Order of ${num(c, o.quantity)} ${unit}`, [
      { color: VIOLET, name: 'Placed', value: dayName(c, o.placed) },
      ...(o.received != null
        ? [{ name: 'Received', value: `${dayName(c, o.received)}, after ${num(c, o.received - o.placed)} days` }]
        : [{ name: 'Received', value: 'not yet' }]),
    ]);
  });
  if (roomy) {
    const last = pts.at(-1)!;
    const bits = [`${num(c, last.stock)} ${unit} now`];
    if (out.length) bits.push(`${out.length} days out of stock`);
    if (last.stock <= reorder) bits.push('time to order');
    const t = text(c, 4, 15, fit(bits.join('  ·  '), c.w - 8, 12, c.theme.font), c.svg, {
      size: 12,
      weight: 700,
      fill: last.stock <= (safety ?? 0) ? BAD : c.theme.strong,
    });
    t.setAttribute('data-part', 'summary');
  }
  scrub(
    c,
    p,
    xs,
    top.map(([, y]) => y),
    (i) => ({
      title: dayName(c, pts[i].t),
      rows: [
        { color: BLUE, name: STOCK, value: `${num(c, pts[i].stock)} ${unit}` },
        ...(pts[i].stock <= reorder
          ? [{ color: WATCH, name: '', value: pts[i].stock <= 0 ? 'out of stock' : 'below the reorder point' }]
          : []),
      ],
    }),
  );
}

export const stocklevel: ChartDefinition<StockLevelSpec> = {
  draw,
  describe: (s) => {
    const pts = points(s);
    if (!pts.length) return 'Stock level, no data';
    const out = pts.filter((d) => d.stock <= 0).length;
    return `Stock from ${Math.min(...pts.map((d) => d.stock))} to ${Math.max(...pts.map((d) => d.stock))} ${s.unit ?? 'units'}, reorder point ${s.reorder}, ${orders(s).length} orders, ${out} days out of stock`;
  },
  table: (s) => [['Date', 'Stock'], ...(s.data ?? []).map((d): Cell[] => [d.date, d.stock])],
};
