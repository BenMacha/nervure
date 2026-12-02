import { addMark, isNum, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth, wrap } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { AirQualitySpec } from '../../../specs/themes-energy.ts';
import { counted, grow, series, tips } from '../../shared.ts';
import { dial, halo, needle, num } from './kit.ts';

/** The bands of the United States index. */
export const US_BANDS = [
  { to: 50, name: 'Good', color: '#2a9d8f' },
  { to: 100, name: 'Moderate', color: '#e9b44c' },
  { to: 150, name: 'Unhealthy for sensitive groups', color: '#f08c3c' },
  { to: 200, name: 'Unhealthy', color: '#d1495b' },
  { to: 300, name: 'Very unhealthy', color: '#9c2f4f' },
  { to: 500, name: 'Hazardous', color: '#6b1d3a' },
];

function draw(c: Ctx, s: AirQualitySpec): void {
  if (!isNum(s.value)) return;
  const bands = (s.bands?.length ? s.bands : US_BANDS).map((b, i) => ({
    ...b,
    color: b.color ?? US_BANDS[Math.min(5, i)].color,
  }));
  const n = bands.length;
  // Each band takes the same share of the dial, whatever its width in index points.
  const share = (v: number) => {
    let lo = 0;
    for (let i = 0; i < n; i++) {
      if (v <= bands[i].to) return (i + (v - lo) / (bands[i].to - lo || 1)) / n;
      lo = bands[i].to;
    }
    return 1;
  };
  const bandOf = (v: number) => bands.find((b) => v <= b.to) ?? bands[n - 1];
  const list = (s.pollutants ?? []).filter((q) => isNum(q.index));
  const wide = list.length > 0 && c.w >= 1.5 * c.h && c.w >= 360;
  const tall = list.length > 0 && !wide && c.h >= 320;
  const barsH = tall ? Math.min(list.length * 26 + 8, c.h * 0.4) : 0;
  const area = wide ? { x: 0, y: 0, w: c.w * 0.5, h: c.h } : { x: 0, y: 0, w: c.w, h: c.h - barsH };
  const g = series(c);
  let lo = 0;
  const d = dial(
    c,
    g,
    bands.map((b, i) => {
      const out = {
        from: i / n,
        to: (i + 1) / n,
        color: b.color,
        name: b.name,
        rows: [{ name: 'Index', value: `${c.fmt(lo)} to ${c.fmt(b.to)}` }],
      };
      lo = b.to;
      return out;
    }),
    [{ t: 0, label: '0' }, ...bands.map((b, i) => ({ t: (i + 1) / n, label: c.fmt(b.to) }))],
    { sweep: 0.72, width: 0.2, area },
  );
  const now = bandOf(s.value);
  const hand = needle(c, d, share(s.value), c.theme.strong, 0.7);
  const main = list.reduce<(typeof list)[number] | null>((b, q) => (!b || q.index > b.index ? q : b), null);
  const rows = [
    { color: now.color, name: 'Index', value: c.fmt(s.value) },
    ...(main ? [{ name: 'Main pollutant', value: main.name }] : []),
  ];
  addMark(c, {
    el: hand,
    x: d.cx,
    y: d.cy - d.r * 0.4,
    title: now.name,
    rows,
    label: `${now.name}, index ${s.value}`,
    point: { label: now.name, value: s.value, index: 0 },
  });
  const size = Math.max(13, Math.min(34, d.r * 0.3));
  const fig = text(c, d.cx, d.cy + d.r * 0.42, '', d.g, { anchor: 'middle', size, weight: 700, fill: c.theme.strong });
  counted(c, fig, Math.round(s.value));
  if (d.r >= 46)
    wrap(now.name, d.r * 1.3, 12, c.theme.font, 2).forEach((line, k) =>
      halo(c, d.cx, d.cy + d.r * 0.42 + size * 0.7 + k * 14, line, d.g, {
        anchor: 'middle',
        size: 12,
        weight: 700,
        fill: now.color,
      }),
    );
  if (!wide && !tall) return;
  // Pollutants: a bar each on the scale of the index.
  const F = c.theme.font;
  const box = wide
    ? { x: c.w * 0.5 + 10, y: 12, w: c.w * 0.5 - 22, h: c.h - 24 }
    : { x: 12, y: c.h - barsH + 4, w: c.w - 24, h: barsH - 8 };
  const step = Math.min(34, box.h / list.length);
  const L = box.x + Math.min(box.w * 0.35, 8 + Math.max(...list.map((q) => textWidth(q.name, 12, F))));
  const top = Math.max(...bands.map((b) => b.to));
  const W = Math.max(10, box.x + box.w - L - 34);
  const x = (v: number) => L + share(Math.min(v, top)) * W;
  const y0 = box.y + (box.h - step * list.length) / 2;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  bands.forEach((b, i) =>
    svgEl(
      'rect',
      { x: L + (i / n) * W, y: y0, width: W / n, height: step * list.length, fill: b.color, 'fill-opacity': 0.08 },
      back,
    ),
  );
  list.forEach((q, i) => {
    const y = y0 + i * step + step / 2;
    text(c, L - 8, y + 4, fit(q.name, L - box.x - 8, 12, F), back, {
      anchor: 'end',
      weight: q === main ? 700 : undefined,
    });
    const b = bandOf(q.index);
    const e = svgEl(
      'rect',
      {
        x: L,
        y: y - step * 0.28,
        width: Math.max(1, x(q.index) - L),
        height: step * 0.56,
        rx: 3,
        fill: b.color,
        'data-series': q.name,
      },
      g,
    );
    grow(c, e, L, y, 'X', i * 80, 600);
    text(c, x(q.index) + 5, y + 4, c.fmt(q.index), g, { size: 11, weight: 700, fill: c.theme.strong });
    tips(c, e, q.name, [
      { color: b.color, name: 'Index', value: `${c.fmt(q.index)}, ${b.name}` },
      ...(isNum(q.value) ? [{ name: 'Concentration', value: `${num(c, q.value)} ${q.unit ?? ''}`.trim() }] : []),
    ]);
  });
}

export const airquality: ChartDefinition<AirQualitySpec> = {
  draw,
  describe: (s) => {
    const b = (s.bands?.length ? s.bands : US_BANDS).find((x) => s.value <= x.to);
    return `Air quality index ${s.value}${b ? `, ${b.name.toLowerCase()}` : ''}`;
  },
  table: (s) => [
    ['Name', 'Index', 'Concentration', 'Unit'],
    ['Overall', s.value, null, null],
    ...(s.pollutants ?? []).map((q): Cell[] => [q.name, q.index, q.value ?? null, q.unit ?? null]),
  ],
};
