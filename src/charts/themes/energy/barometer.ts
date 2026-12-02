import { addMark, isNum, text, type Ctx } from '../../../core/context.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { BarometerSpec } from '../../../specs/themes-energy.ts';
import { counted, series } from '../../shared.ts';
import { dial, needle, num } from './kit.ts';

const WORDS: [number, string, string][] = [
  [975, 'Stormy', '#6b5fa8'],
  [995, 'Rain', '#4f8fd8'],
  [1015, 'Change', '#9aa5ad'],
  [1035, 'Fair', '#e9b44c'],
  [Infinity, 'Very dry', '#e0603f'],
];

/** Tendency over three hours, in the words of weather services. */
export function tendency(change: number): string {
  const a = Math.abs(change);
  if (a < 1) return 'Steady';
  const way = change > 0 ? 'Rising' : 'Falling';
  return a < 3.6 ? `${way} slowly` : a <= 6 ? way : `${way} quickly`;
}

function draw(c: Ctx, s: BarometerSpec): void {
  if (!isNum(s.value)) return;
  const min = s.min ?? 950;
  const max = Math.max(min + 1, s.max ?? 1050);
  const unit = s.unit ?? 'hPa';
  const t = (v: number) => (v - min) / (max - min);
  const g = series(c);
  let from = min;
  const bands = WORDS.map(([to, name, color]) => {
    const b = {
      from: t(from),
      to: t(Math.min(max, to)),
      color,
      name,
      rows: [{ name: 'From', value: `${c.fmt(Math.max(min, from))} to ${c.fmt(Math.min(max, to))} ${unit}` }],
    };
    from = to;
    return b;
  }).filter((b) => b.to > 0 && b.from < 1);
  const ticks = niceDomain([min, max], { min, max, count: 6 }).ticks.map((v) => ({ t: t(v), label: c.fmt(v) }));
  const d = dial(c, g, bands, ticks, { sweep: 0.75 });
  // Words of the dial, along the band.
  if (d.r >= 110)
    for (const b of bands) {
      const a = d.angle((b.from + b.to) / 2);
      const x = d.cx + d.r * 0.55 * Math.sin(a);
      const y = d.cy - d.r * 0.55 * Math.cos(a);
      text(c, x, y + 4, b.name, d.g, { anchor: 'middle', size: 10, weight: 600, fill: c.theme.label });
    }
  if (isNum(s.previous)) needle(c, d, t(s.previous), c.theme.muted, 0.88, 0.02);
  const hand = needle(c, d, t(s.value), c.theme.strong);
  const change = isNum(s.previous) ? s.value - s.previous : null;
  const word = WORDS.find(([to]) => s.value < to)![1];
  const rows = [
    { name: 'Pressure', value: `${num(c, s.value)} ${unit}` },
    ...(change !== null
      ? [
          {
            name: `Change in ${s.since ?? '3 h'}`,
            value: `${change >= 0 ? '+' : '−'}${num(c, Math.abs(change))} ${unit}`,
          },
          { name: 'Tendency', value: tendency(change) },
        ]
      : []),
  ];
  addMark(c, {
    el: hand,
    x: d.cx,
    y: d.cy - d.r * 0.5,
    title: word,
    rows,
    label: [word, ...rows.map((r) => `${r.name}: ${r.value}`)].join(', '),
    point: { label: word, value: s.value, index: 0 },
  });
  const size = Math.max(12, Math.min(30, d.r * 0.24));
  const figure = text(c, d.cx, d.cy + d.r * 0.42, '', d.g, {
    anchor: 'middle',
    size,
    weight: 700,
    fill: c.theme.strong,
  });
  counted(c, figure, s.value, ` ${unit}`, min);
  if (d.r >= 50 && change !== null)
    text(
      c,
      d.cx,
      d.cy + d.r * 0.42 + size * 0.8,
      `${change > 0.5 ? '↗' : change < -0.5 ? '↘' : '→'} ${tendency(change)}`,
      d.g,
      {
        anchor: 'middle',
        size: 11,
        fill: c.theme.muted,
      },
    );
}

export const barometer: ChartDefinition<BarometerSpec> = {
  draw,
  describe: (s) =>
    `Barometer ${s.value} ${s.unit ?? 'hPa'}${isNum(s.previous) ? `, ${tendency(s.value - s.previous).toLowerCase()}` : ''}`,
  table: (s) => {
    const rows: Cell[][] = [
      ['Reading', `Pressure (${s.unit ?? 'hPa'})`],
      ['Now', s.value],
    ];
    if (isNum(s.previous)) rows.push([`${s.since ?? '3 h'} before`, s.previous]);
    return rows;
  },
};
