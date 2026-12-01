import { inkOn, isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth, wrap } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { PropertySpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, counted, grow, series, tips } from '../shared.ts';
import { CLASSES, ENERGY_COLORS } from './energy.ts';
import { BLUE, label } from './kit.ts';

const perM2 = (s: PropertySpec): number | null =>
  isNum(s.price) && isNum(s.area) && s.area > 0 ? s.price / s.area : null;
const diff = (a: number, b: number) => `${a >= b ? '+' : '−'}${Math.round((Math.abs(a - b) / (b || 1)) * 100)} %`;

/** Name, price and features; returns the height used. */
function card(c: Ctx, g: SVGGElement, x: number, y: number, w: number, s: PropertySpec): number {
  const F = c.theme.font;
  const box = svgEl('g', {}, g);
  svgEl('rect', { x, y, width: 44, height: 44, rx: 10, fill: BLUE, 'fill-opacity': 0.16 }, box);
  svgEl(
    'path',
    {
      d: `M${x + 10} ${y + 22}L${x + 22} ${y + 11}L${x + 34} ${y + 22}M${x + 13} ${y + 20}V${y + 34}H${x + 31}V${y + 20}M${x + 19} ${y + 34}V${y + 27}H${x + 25}V${y + 34}`,
      fill: 'none',
      stroke: BLUE,
      'stroke-width': 2,
      'stroke-linejoin': 'round',
      'stroke-linecap': 'round',
    },
    box,
  );
  const lines = wrap(s.name ?? '', w - 56, 14, F, 2);
  lines.forEach((l, i) => text(c, x + 54, y + 15 + i * 17, l, g, { size: 14, weight: 700, fill: c.theme.strong }));
  if (s.place)
    text(c, x + 54, y + 15 + lines.length * 17, fit(s.place, w - 56, 12, F), g, { size: 12, fill: c.theme.muted });
  let at = y + Math.max(54, 22 + lines.length * 17 + (s.place ? 14 : 0)) + 26;
  if (isNum(s.price)) {
    const p = text(c, x, at, c.fmt(s.price), g, { size: 26, weight: 800, fill: c.theme.strong });
    counted(c, p, s.price);
    const m2 = perM2(s);
    if (m2 !== null) text(c, x, at + 18, `${c.fmt(Math.round(m2))} per m²`, g, { size: 12, fill: c.theme.label });
    at += 30;
  }
  // Features as chips, on as many lines as needed.
  const chips = [
    isNum(s.area) ? `${new Intl.NumberFormat(c.locale).format(s.area)} m²` : '',
    isNum(s.rooms) ? `${s.rooms} rooms` : '',
    isNum(s.bedrooms) ? `${s.bedrooms} bedrooms` : '',
    s.floor ? `Floor ${s.floor}` : '',
  ].filter(Boolean);
  const k = CLASSES.indexOf((s.energy ?? '').toUpperCase());
  let cx = x;
  let cy = at + 4;
  const place = (cw: number) => {
    if (cx + cw > x + w && cx > x) {
      cx = x;
      cy += 28;
    }
    const left = cx;
    cx += cw + 6;
    return left;
  };
  chips.forEach((t, i) => {
    const cw = textWidth(t, 12, F) + 18;
    const left = place(cw);
    const e = svgEl('g', {}, g);
    svgEl('rect', { x: left, y: cy, width: cw, height: 22, rx: 11, fill: c.theme.grid }, e);
    label(c, left + cw / 2, cy + 15, t, e, { anchor: 'middle', size: 12, fill: c.theme.strong });
    appear(c, e, 300 + i * 80, 300);
  });
  if (k >= 0) {
    const t = `Energy ${CLASSES[k]}`;
    const cw = textWidth(t, 12, F) + 18;
    const left = place(cw);
    const e = svgEl('g', { 'data-part': 'energy' }, g);
    svgEl('rect', { x: left, y: cy, width: cw, height: 22, rx: 11, fill: ENERGY_COLORS[k] }, e);
    label(c, left + cw / 2, cy + 15, t, e, { anchor: 'middle', size: 12, weight: 700, fill: inkOn(ENERGY_COLORS[k]) });
    appear(c, e, 300 + chips.length * 80, 300);
  }
  return cy + (chips.length || k >= 0 ? 26 : 0) - y;
}

/** Bars of price per m², this home first. */
function compare(c: Ctx, g: SVGGElement, x: number, y: number, w: number, h: number, s: PropertySpec): number {
  const own = perM2(s);
  const rows = [
    ...(own !== null ? [{ name: 'This home', value: own, own: true }] : []),
    ...(s.compare ?? []).filter((d) => isNum(d.value) && d.value >= 0).map((d) => ({ ...d, own: false })),
  ];
  if (!rows.length || h < 30) return 0;
  const F = c.theme.font;
  text(c, x, y + 12, 'Price per m²', g, { size: 12, weight: 700, fill: c.theme.strong });
  const top = y + 22;
  const step = Math.min(30, (h - 24) / rows.length);
  const L = x + Math.min(w * 0.4, 8 + Math.max(...rows.map((d) => textWidth(d.name, 11, F))));
  const vw = Math.max(...rows.map((d) => textWidth(c.fmt(Math.round(d.value)), 11, F))) + 6;
  const max = Math.max(1, ...rows.map((d) => d.value));
  const bar = (v: number) => Math.max(0, ((x + w - vw - L) * v) / max);
  rows.forEach((d, i) => {
    const by = top + i * step;
    const color = d.own ? BLUE : c.theme.muted;
    const e = svgEl('g', { 'data-series': d.name }, g);
    text(c, L - 6, by + step / 2 + 4, fit(d.name, L - x - 6, 11, F), e, {
      anchor: 'end',
      size: 11,
      weight: d.own ? 700 : undefined,
    });
    const r = svgEl(
      'rect',
      { x: L, y: by + step * 0.18, width: bar(d.value), height: step * 0.64, rx: 3, fill: color },
      e,
    );
    if (!d.own) r.setAttribute('fill-opacity', '0.45');
    text(c, L + bar(d.value) + 4, by + step / 2 + 4, c.fmt(Math.round(d.value)), e, {
      size: 11,
      fill: c.theme.strong,
      weight: d.own ? 700 : undefined,
    });
    grow(c, r, L, by, 'X', 400 + i * 80, 500);
    tips(c, e, d.name, [
      { color, name: 'per m²', value: c.fmt(Math.round(d.value)) },
      ...(own !== null && !d.own ? [{ name: 'This home', value: diff(own, d.value) }] : []),
    ]);
  });
  if (own !== null)
    svgEl(
      'line',
      {
        x1: L + bar(own),
        x2: L + bar(own),
        y1: top,
        y2: top + rows.length * step,
        stroke: BLUE,
        'stroke-dasharray': '3 3',
      },
      g,
    );
  return 22 + rows.length * step;
}
/** Moves a block to the middle of the height. */
const middle = (g: SVGGElement, used: number, h: number) => {
  if (h > used) g.setAttribute('transform', `translate(0 ${(h - used) / 2})`);
};

function draw(c0: Ctx, s: PropertySpec): void {
  const wide = c0.w >= 560;
  const n = 1 + (s.compare?.length ?? 0);
  const c = wide ? scaled(c0, 560, 220) : scaled(c0, 340, 200 + 24 + n * 24);
  const g = series(c);
  if (wide) {
    const cw = c.w * 0.5;
    const a = svgEl('g', {}, g);
    middle(a, card(c, a, 6, 6, cw - 20, s), c.h - 12);
    const b = svgEl('g', {}, g);
    middle(b, compare(c, b, cw + 10, 6, c.w - cw - 16, c.h - 12, s), c.h - 12);
  } else {
    const used = card(c, g, 6, 6, c.w - 12, s);
    compare(c, g, 6, used + 18, c.w - 12, c.h - used - 22, s);
  }
}

export const property: ChartDefinition<PropertySpec> = {
  draw,
  describe: (s) => {
    const m2 = perM2(s);
    return [
      s.name,
      s.place,
      isNum(s.price) ? `price ${s.price}` : '',
      isNum(s.area) ? `${s.area} m²` : '',
      m2 !== null ? `${Math.round(m2)} per m²` : '',
      ...(s.compare ?? []).map((d) => `${d.name} ${d.value} per m²`),
    ]
      .filter(Boolean)
      .join(', ');
  },
  table: (s) => {
    const m2 = perM2(s);
    return [
      ['Place', 'Price per m²', 'Price', 'Area'],
      [
        s.name ?? '',
        m2 !== null ? Math.round(m2) : null,
        isNum(s.price) ? s.price : null,
        isNum(s.area) ? s.area : null,
      ],
      ...(s.compare ?? []).map((d): Cell[] => [d.name, isNum(d.value) ? d.value : null, null, null]),
    ];
  },
};
