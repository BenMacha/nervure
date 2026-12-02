import { addMark, isNum, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { DoseRateSpec } from '../../../specs/themes-energy.ts';
import { grow, percent, series, tips } from '../../shared.ts';
import { ALERT, dial, FAIR, halo, HIGH, needle, num, OK, WATCH } from './kit.ts';

/** Usual levels of a dose rate, µSv/h. */
export const DOSE_BANDS = [
  { to: 0.3, name: 'Natural background', color: OK },
  { to: 1, name: 'Slightly raised', color: FAIR },
  { to: 10, name: 'Raised', color: WATCH },
  { to: 100, name: 'High', color: HIGH },
  { to: 1000, name: 'Very high', color: ALERT },
];
const LO = 0.01;

function draw(c: Ctx, s: DoseRateSpec): void {
  if (!isNum(s.value)) return;
  const bands = (s.bands?.length ? s.bands : DOSE_BANDS).map((b, i) => ({
    ...b,
    color: b.color ?? DOSE_BANDS[Math.min(4, i)].color,
  }));
  const hi = Math.max(LO * 10, bands[bands.length - 1].to);
  const t = (v: number) => (Math.log10(Math.max(LO, v)) - Math.log10(LO)) / (Math.log10(hi) - Math.log10(LO));
  const hasTotal = isNum(s.total);
  const g = series(c);
  let from = LO;
  const d = dial(
    c,
    g,
    bands.map((b) => {
      const out = {
        from: t(from),
        to: t(b.to),
        color: b.color,
        name: b.name,
        rows: [{ name: 'Rate', value: `${num(c, from, 2)} to ${num(c, b.to, 2)} µSv/h` }],
      };
      from = b.to;
      return out;
    }),
    Array.from({ length: Math.round(Math.log10(hi / LO)) + 1 }, (_, k) => LO * 10 ** k).map((v) => ({
      t: t(v),
      label: num(c, v, 2),
    })),
    { sweep: 0.72, width: 0.16, bottom: hasTotal && c.h >= 160 ? 40 : 0 },
  );
  const band = bands.find((b) => s.value <= b.to) ?? bands[bands.length - 1];
  const hand = needle(c, d, t(s.value), c.theme.strong, 0.72);
  addMark(c, {
    el: hand,
    x: d.cx,
    y: d.cy - d.r * 0.4,
    title: band.name,
    rows: [{ color: band.color, name: 'Dose rate', value: `${num(c, s.value, 3)} µSv/h` }],
    label: `${band.name}, ${s.value} µSv/h`,
    point: { label: band.name, value: s.value, index: 0 },
  });
  const size = Math.max(12, Math.min(28, d.r * 0.24));
  text(c, d.cx, d.cy + d.r * 0.4, num(c, s.value, s.value < 1 ? 3 : 1), d.g, {
    anchor: 'middle',
    size,
    weight: 700,
    fill: c.theme.strong,
  });
  if (d.r >= 46) {
    text(c, d.cx, d.cy + d.r * 0.4 + 15, 'µSv/h', d.g, { anchor: 'middle', size: 11, fill: c.theme.muted });
    halo(c, d.cx, d.cy + d.r * 0.4 + 31, fit(band.name, d.r * 1.6, 12, c.theme.font), d.g, {
      anchor: 'middle',
      size: 12,
      weight: 700,
      fill: band.color,
    });
  }
  // The dose added up, against its limit.
  if (hasTotal && c.h >= 160) {
    const limit = isNum(s.limit) && s.limit > 0 ? s.limit : 1;
    const x0 = Math.max(10, c.w / 2 - 140);
    const w = Math.min(280, c.w - 20);
    const y = c.h - 22;
    text(c, x0, y - 6, `Dose ${num(c, s.total!, 3)} mSv`, g, { size: 11, weight: 700, fill: c.theme.strong });
    text(c, x0 + w, y - 6, `limit ${num(c, limit, 2)} mSv`, g, { anchor: 'end', size: 11, fill: c.theme.muted });
    svgEl('rect', { x: x0, y, width: w, height: 8, rx: 4, fill: c.theme.grid }, g);
    const share = Math.min(1, s.total! / limit);
    const bar = svgEl(
      'rect',
      {
        x: x0,
        y,
        width: Math.max(0, w * share),
        height: 8,
        rx: 4,
        fill: share >= 1 ? ALERT : share > 0.5 ? WATCH : OK,
      },
      g,
    );
    grow(c, bar, x0, y, 'X', 400, 800);
    tips(c, bar, 'Dose added up', [
      { name: 'Dose', value: `${num(c, s.total!, 3)} mSv` },
      { name: 'Of the limit', value: percent(c, s.total!, limit) },
    ]);
  }
}

export const doserate: ChartDefinition<DoseRateSpec> = {
  draw,
  describe: (s) => `Dose rate ${s.value} µSv/h${isNum(s.total) ? `, ${s.total} mSv added up` : ''}`,
  table: (s) => {
    const rows: Cell[][] = [
      ['Reading', 'Value'],
      ['Dose rate (µSv/h)', s.value],
    ];
    if (isNum(s.total)) rows.push(['Dose (mSv)', s.total], ['Limit (mSv)', s.limit ?? 1]);
    return rows;
  },
};
