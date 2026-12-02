import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { FightCardSpec } from '../../specs/sport.ts';
import { appear, series, tips } from '../shared.ts';
import { sum, versus } from './kit.ts';

type Judge = FightCardSpec['judges'][number];
const rounds = (j: Judge) => (j.rounds ?? []).filter((r) => Array.isArray(r) && r.length === 2);
const totals = (j: Judge): [number, number] => [sum(rounds(j).map((r) => r[0])), sum(rounds(j).map((r) => r[1]))];
/** The decision from the cards: unanimous, split, majority or a draw. */
export function decision(s: FightCardSpec): { winner: number; text: string } {
  const cards = s.judges.map(totals).map(([a, b]) => (a > b ? 0 : a < b ? 1 : -1));
  const won = [0, 1].map((k) => cards.filter((w) => w === k).length);
  const even = cards.length - won[0] - won[1];
  const name = (k: number) => s.fighters?.[k]?.name ?? `Fighter ${k + 1}`;
  if (!cards.length || won[0] === won[1])
    return { winner: -1, text: cards.length ? `Draw (${won[0]}–${won[1]}${even ? `–${even}` : ''})` : '' };
  const k = won[0] > won[1] ? 0 : 1;
  const kind = won[1 - k] ? 'Split decision' : even ? 'Majority decision' : 'Unanimous decision';
  return { winner: k, text: `${kind} for ${name(k)} (${won[k]}–${won[1 - k]}${even ? `–${even}` : ''})` };
}

function draw(c: Ctx, s: FightCardSpec): void {
  const F = c.theme.font;
  const sides = [0, 1].map((k) => s.fighters?.[k] ?? { name: `Fighter ${k + 1}` });
  const colors = sides.map((t, i) => c.color(t.name, t.color, i));
  const judges = s.judges ?? [];
  const n = Math.max(0, ...judges.map((j) => rounds(j).length));
  const g = series(c);
  versus(c, g, sides, colors, 16);
  if (!judges.length || !n) return;
  const verdict = decision(s);
  const foot = c.h > 130 ? 26 : 0;
  const nameW = Math.min(c.w * 0.22, 100);
  const cw = (c.w - nameW) / (n + 1.4);
  const top = 30;
  const rh = Math.max(16, Math.min(44, (c.h - top - foot - 18) / judges.length));
  const size = Math.max(8, Math.min(13, rh * 0.32, cw * 0.42));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const cx = (j: number) => nameW + (j + 0.5) * cw;
  for (let j = 0; j < n; j++)
    text(c, cx(j), top + 10, String(j + 1), back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  text(c, nameW + n * cw + 0.7 * cw, top + 10, 'Total', back, {
    anchor: 'middle',
    size: 10,
    weight: 700,
    fill: c.theme.muted,
  });
  judges.forEach((jd, i) => {
    const y = top + 16 + i * rh;
    const e = svgEl('g', { 'data-series': jd.name }, g);
    if (i % 2) svgEl('rect', { x: 0, y, width: c.w, height: rh, fill: c.theme.grid, 'fill-opacity': 0.35 }, e);
    text(c, 4, y + rh / 2 + 4, fit(jd.name, nameW - 8, 12, F), e, { size: 12, weight: 600, fill: c.theme.strong });
    const cell = (x: number, w: number, pair: [number, number], bold: boolean, delay: number) => {
      const k = pair[0] > pair[1] ? 0 : pair[0] < pair[1] ? 1 : -1;
      const box = svgEl('g', {}, e);
      svgEl(
        'rect',
        {
          x: x - w / 2 + 1.5,
          y: y + 2,
          width: Math.max(0, w - 3),
          height: rh - 4,
          rx: 4,
          fill: k < 0 ? c.theme.grid : colors[k],
          'fill-opacity': k < 0 ? 0.6 : bold ? 0.3 : 0.18,
        },
        box,
      );
      [0, 1].forEach((side) =>
        text(c, x, y + rh / 2 + (side ? size + 1 : -2), String(pair[side]), box, {
          anchor: 'middle',
          size,
          weight: k === side ? 800 : 400,
          fill: k === side ? c.theme.strong : c.theme.muted,
        }),
      );
      appear(c, box, delay, 250);
      return box;
    };
    rounds(jd).forEach((r, j) => {
      const b = cell(cx(j), cw, r, false, 80 * j + i * 40);
      tips(
        c,
        b,
        `${jd.name}, round ${j + 1}`,
        [0, 1].map((k) => ({ color: colors[k], name: sides[k].name, value: String(r[k]) })),
      );
    });
    const t = totals(jd);
    const b = cell(nameW + n * cw + 0.7 * cw, cw * 1.3, t, true, 80 * n + 200);
    tips(
      c,
      b,
      `${jd.name}, total`,
      [0, 1].map((k) => ({ color: colors[k], name: sides[k].name, value: String(t[k]) })),
    );
  });
  if (foot && verdict.text) {
    const v = text(
      c,
      c.w / 2,
      top + 16 + judges.length * rh + 18,
      fit(verdict.text, c.w - 8, c.w < 400 ? 11 : 13, F),
      g,
      {
        anchor: 'middle',
        size: c.w < 400 ? 11 : 13,
        weight: 700,
        fill: verdict.winner < 0 ? c.theme.strong : colors[verdict.winner],
      },
    );
    appear(c, v, 80 * n + 500);
  }
}

export const fightcard: ChartDefinition<FightCardSpec> = {
  draw,
  describe: (s) =>
    `${s.fighters?.[0]?.name} against ${s.fighters?.[1]?.name}: ${s.judges
      .map((j) => `${j.name} ${totals(j).join('–')}`)
      .join(', ')}. ${decision(s).text}`,
  table: (s) => {
    const n = Math.max(0, ...s.judges.map((j) => rounds(j).length));
    return [
      ['Judge', 'Fighter', ...Array.from({ length: n }, (_, j) => `Round ${j + 1}`), 'Total'],
      ...s.judges.flatMap((j) =>
        [0, 1].map((k): Cell[] => [
          j.name,
          s.fighters?.[k]?.name ?? null,
          ...Array.from({ length: n }, (_, r) => rounds(j)[r]?.[k] ?? null),
          totals(j)[k],
        ]),
      ),
    ];
  },
};
