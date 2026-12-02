import { text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { PriceTrackSpec } from '../../../specs/themes-living.ts';
import { appear, series, tips, trace } from '../../shared.ts';
import { plot, scrub } from '../../health/kit.ts';
import { BAD, BLUE, day, dayName, dayTicks, fin, GOOD, halo, label, nothing } from './kit.ts';

const points = (s: PriceTrackSpec) =>
  (s.data ?? [])
    .map((d) => ({ t: day(d.date), price: d.price }))
    .filter((d): d is { t: number; price: number } => d.t !== null && Number.isFinite(d.price))
    .sort((a, b) => a.t - b.t);
/** Price on a day: the last one known before it. */
const priceOn = (pts: { t: number; price: number }[], t: number) => {
  let v: number | null = null;
  for (const p of pts) if (p.t <= t) v = p.price;
  return v;
};
export interface Promo {
  name: string;
  from: number;
  to: number;
  /** Lowest price in the days before. */
  reference: number | null;
  /** Lowest price during it. */
  low: number | null;
  /** Cut against the reference, in %. */
  cut: number | null;
}
export function promos(s: PriceTrackSpec): Promo[] {
  const pts = points(s);
  const window = Math.max(1, fin(s.window, 30));
  return (s.promos ?? []).flatMap((p) => {
    const from = day(p.from);
    const to = day(p.to);
    if (from === null || to === null || to < from) return [];
    const before = [
      priceOn(pts, from - window),
      ...pts.filter((d) => d.t >= from - window && d.t < from).map((d) => d.price),
    ].filter((v): v is number => v != null);
    const during = [priceOn(pts, from), ...pts.filter((d) => d.t >= from && d.t <= to).map((d) => d.price)].filter(
      (v): v is number => v != null,
    );
    const reference = before.length ? Math.min(...before) : null;
    const low = during.length ? Math.min(...during) : null;
    const cut = reference && low != null ? (1 - low / reference) * 100 : null;
    return [{ name: p.name ?? 'Promotion', from, to, reference, low, cut }];
  });
}

function draw(c: Ctx, s: PriceTrackSpec): void {
  const pts = points(s);
  if (!pts.length) {
    nothing(c);
    return;
  }
  const t0 = pts[0].t;
  const t1 = Math.max(t0 + 1, pts.at(-1)!.t);
  const roomy = c.w >= 240 && c.h >= 140;
  const head = roomy ? 22 : 0;
  const right = c.w >= 240 ? Math.min(90, 16 + textWidth(c.fmt(pts.at(-1)!.price), 12, c.theme.font)) : 8;
  const xd = { min: t0, max: t1, ticks: dayTicks(t0, t1, c.w - right - 50) };
  const yd = niceDomain(
    pts.map((d) => d.price),
    { count: Math.max(2, Math.floor(c.h / 60)) },
  );
  const p = plot(c, xd, yd, { x: (v) => dayName(c, v), top: head + 4, right });
  const g = series(c);
  const list = promos(s);
  // promotions first, under the price
  list.forEach((m, i) => {
    const x0 = p.x(Math.max(t0, m.from));
    const x1 = p.x(Math.min(t1, m.to + 1));
    if (x1 <= x0) return;
    const e = svgEl('g', { 'data-part': 'promo' }, g);
    svgEl(
      'rect',
      { x: x0, y: p.T, width: x1 - x0, height: Math.max(0.5, p.B - p.T), fill: BAD, 'fill-opacity': 0.1 },
      e,
    );
    if (m.reference != null) {
      const ry = p.y(m.reference);
      svgEl(
        'line',
        { x1: x0, x2: x1, y1: ry, y2: ry, stroke: c.theme.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' },
        e,
      );
    }
    const cut = m.cut != null ? `−${Math.round(m.cut)} %` : '';
    if (cut && x1 - x0 >= textWidth(cut, 11, c.theme.font) + 8)
      label(c, (x0 + x1) / 2, p.T + 13, cut, e, { anchor: 'middle', size: 11, weight: 800, fill: BAD });
    appear(c, e, 200 + i * 80, 300);
    tips(c, e, m.name, [
      { name: 'From', value: `${dayName(c, m.from)} to ${dayName(c, m.to)}` },
      ...(m.reference != null
        ? [{ color: c.theme.muted, name: `Lowest of the ${fin(s.window, 30)} days before`, value: c.fmt(m.reference) }]
        : []),
      ...(m.low != null ? [{ color: BAD, name: 'Promotion price', value: c.fmt(m.low) }] : []),
      ...(m.cut != null ? [{ name: 'Real cut', value: `${Math.round(m.cut)} %` }] : []),
    ]);
  });
  // the price holds until it changes
  let d = `M${p.x(pts[0].t).toFixed(1)} ${p.y(pts[0].price).toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) d += `H${p.x(pts[i].t).toFixed(1)}V${p.y(pts[i].price).toFixed(1)}`;
  d += `H${p.x(t1).toFixed(1)}`;
  const line = svgEl(
    'path',
    { d, fill: 'none', stroke: BLUE, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'data-series': 'Price' },
    g,
  );
  trace(c, line, 0, 1000);
  const lo = pts.reduce((a, b) => (b.price < a.price ? b : a));
  const hi = pts.reduce((a, b) => (b.price > a.price ? b : a));
  for (const [m, color, word] of [
    [lo, GOOD, 'lowest'],
    [hi, BAD, 'highest'],
  ] as const) {
    const e = svgEl(
      'circle',
      {
        cx: p.x(m.t),
        cy: p.y(m.price),
        r: 4.5,
        fill: color,
        stroke: c.theme.surface,
        'stroke-width': 2,
        'data-part': word,
      },
      g,
    );
    if (roomy)
      halo(
        c,
        label(c, p.x(m.t), p.y(m.price) + (word === 'lowest' ? 18 : -9), `${word} ${c.fmt(m.price)}`, g, {
          anchor: p.x(m.t) > (p.L + p.R) / 2 ? 'end' : 'start',
          size: 11,
          weight: 700,
          fill: color,
        }),
      );
    appear(c, e, 900, 200);
  }
  // the price now, on a tag at the right
  const last = pts.at(-1)!;
  if (right > 30) {
    const y = p.y(last.price);
    const tag = svgEl('g', { 'data-part': 'now' }, g);
    svgEl('path', { d: `M${p.R + 2} ${y}l6 -10H${c.w - 2}v20H${p.R + 8}Z`, fill: BLUE }, tag);
    label(c, (p.R + 8 + c.w - 2) / 2, y + 4, fit(c.fmt(last.price), c.w - p.R - 12, 12, c.theme.font), tag, {
      anchor: 'middle',
      size: 12,
      weight: 700,
      fill: '#ffffff',
    });
  }
  if (roomy) {
    const m = list.at(-1);
    const bits = [`now ${c.fmt(last.price)}`, `lowest ${c.fmt(lo.price)} on ${dayName(c, lo.t)}`];
    if (m?.cut != null) bits.push(`last promotion −${Math.round(m.cut)} % against its reference`);
    const t = text(c, 4, 15, fit(bits.join('  ·  '), c.w - 8, 12, c.theme.font), c.svg, {
      size: 12,
      weight: 700,
      fill: c.theme.strong,
    });
    t.setAttribute('data-part', 'summary');
  }
  scrub(
    c,
    p,
    pts.map((d) => p.x(d.t)),
    pts.map((d) => p.y(d.price)),
    (i) => ({
      title: dayName(c, pts[i].t),
      rows: [{ color: BLUE, name: 'Price', value: c.fmt(pts[i].price) }],
    }),
  );
}

export const pricetrack: ChartDefinition<PriceTrackSpec> = {
  draw,
  describe: (s) => {
    const pts = points(s);
    if (!pts.length) return 'Price history, no data';
    const lo = Math.min(...pts.map((d) => d.price));
    const hi = Math.max(...pts.map((d) => d.price));
    return `Price history: now ${pts.at(-1)!.price}, from ${lo} to ${hi}, ${promos(s).length} promotions`;
  },
  table: (s) => [['Date', 'Price'], ...(s.data ?? []).map((d): Cell[] => [d.date, d.price])],
};
