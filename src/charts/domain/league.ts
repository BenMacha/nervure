import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { LeagueSpec } from '../../specs/domain.ts';
import { GOOD, BAD } from '../../core/compare.ts';
import { series, tips } from '../shared.ts';

type Team = LeagueSpec['teams'][number];
const pointsOf = (t: Team) => t.points ?? t.won * 3 + t.drawn;
const diffOf = (t: Team) => (t.for ?? 0) - (t.against ?? 0);
/** Points, then goal difference, then goals scored. */
export const standings = (teams: Team[]): Team[] =>
  [...teams].sort((a, b) => pointsOf(b) - pointsOf(a) || diffOf(b) - diffOf(a) || (b.for ?? 0) - (a.for ?? 0));
const FORM: Record<string, string> = { W: GOOD, D: '#9aa5ad', L: BAD };
const ZONES = ['#2a9d8f', '#4f9dde', '#c8384f'];

function draw(c: Ctx, s: LeagueSpec): void {
  const list = standings(s.teams);
  const n = list.length;
  if (!n) return;
  const F = c.theme.font;
  const zones = (s.zones ?? []).map((z, i) => ({ ...z, color: c.color(z.label, z.color ?? ZONES[i % 3], i) }));
  const bottom =
    c.h > 160
      ? legend(
          c,
          zones.map((z) => ({ name: z.label, color: z.color })),
        )
      : 0;
  const head = 22;
  const step = Math.max(8, Math.min(30, (c.h - bottom - head - 2) / n));
  const size = Math.max(8, Math.min(12, step * 0.5));
  const form = list.some((t) => t.form?.length);
  const goals = list.some((t) => t.for !== undefined);
  // The columns that fit, from the right: points always.
  const cols: { name: string; w: number; value: (t: Team) => string; bold?: boolean }[] = [
    { name: 'Pts', w: 32, value: (t) => String(pointsOf(t)), bold: true },
  ];
  const add = (name: string, w: number, value: (t: Team) => string) => cols.unshift({ name, w, value });
  if (goals) add('GD', 34, (t) => (diffOf(t) > 0 ? `+${diffOf(t)}` : String(diffOf(t))));
  if (c.w > 380) {
    add('L', 26, (t) => String(t.lost));
    add('D', 26, (t) => String(t.drawn));
    add('W', 26, (t) => String(t.won));
  }
  add('P', 28, (t) => String(t.won + t.drawn + t.lost));
  const dot = Math.max(3, Math.min(6, step * 0.2));
  const formW = form && c.w > 460 ? 5 * dot * 2.8 + 10 : 0;
  const right = c.w - 6 - formW;
  const nameX = 34;
  const used = cols.reduce((t, k) => t + k.w, 0);
  const nameW = right - used - nameX - 4;
  const g = series(c);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  let x = right - used;
  const at = cols.map((k) => (x += k.w));
  cols.forEach((k, i) =>
    text(c, at[i] - 4, 15, k.name, back, { anchor: 'end', size: 11, weight: 600, fill: c.theme.muted }),
  );
  text(c, nameX, 15, 'Team', back, { size: 11, weight: 600, fill: c.theme.muted });
  if (formW) text(c, right + 8, 15, 'Form', back, { size: 11, weight: 600, fill: c.theme.muted });
  svgEl('line', { x1: 0, x2: c.w, y1: head - 1, y2: head - 1, stroke: c.theme.grid }, back);
  list.forEach((t, i) => {
    const y = head + i * step;
    const zone = zones.find((z) => i + 1 >= z.from && i + 1 <= z.to);
    const e = svgEl('g', { 'data-series': t.name }, g);
    svgEl(
      'rect',
      {
        x: 0,
        y,
        width: c.w,
        height: step,
        fill: zone ? zone.color : i % 2 ? c.theme.grid : 'transparent',
        'fill-opacity': zone ? 0.12 : 0.35,
      },
      e,
    );
    if (zone) svgEl('rect', { x: 0, y: y + 1, width: 4, height: step - 2, rx: 1, fill: zone.color }, e);
    const mid = y + step / 2 + size * 0.36;
    text(c, 24, mid, String(i + 1), e, { anchor: 'end', size, weight: 700, fill: c.theme.strong });
    if (t.color) svgEl('circle', { cx: nameX + 4, cy: y + step / 2, r: Math.min(5, step * 0.22), fill: t.color }, e);
    const nx = nameX + (t.color ? 14 : 0);
    text(c, nx, mid, fit(t.name, Math.max(0, nameW - (t.color ? 14 : 0)), size, F), e, {
      size,
      fill: c.theme.strong,
      weight: 600,
    });
    cols.forEach((k, j) =>
      text(c, at[j] - 4, mid, k.value(t), e, {
        anchor: 'end',
        size,
        weight: k.bold ? 700 : 400,
        fill: k.bold ? c.theme.strong : undefined,
      }),
    );
    if (formW)
      (t.form ?? []).slice(-5).forEach((r, j) => {
        const d = svgEl('circle', { cx: right + 10 + dot + j * dot * 2.8, cy: y + step / 2, r: dot, fill: FORM[r] }, e);
        svgEl('title', {}, d, r);
      });
    if (c.anim)
      c.animate(
        e,
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        350,
        i * 40,
      );
    tips(c, e, `${i + 1}. ${t.name}`, [
      { name: `${t.won} W, ${t.drawn} D, ${t.lost} L` },
      ...(goals ? [{ name: 'goals', value: `${t.for ?? 0}–${t.against ?? 0}` }] : []),
      { color: zone?.color, name: zone?.label ?? 'points', value: String(pointsOf(t)) },
    ]);
    if (s.onTeamClick)
      clickable(e, t.name, () => {
        s.onTeamClick?.(t.name);
      });
  });
}

export const league: ChartDefinition<LeagueSpec> = {
  draw,
  describe: (s) =>
    standings(s.teams)
      .map((t, i) => `${i + 1} ${t.name} ${pointsOf(t)} points`)
      .join(', '),
  table: (s) => [
    ['Rank', 'Team', 'Played', 'Won', 'Drawn', 'Lost', 'For', 'Against', 'Points', 'Form'],
    ...standings(s.teams).map((t, i): Cell[] => [
      i + 1,
      t.name,
      t.won + t.drawn + t.lost,
      t.won,
      t.drawn,
      t.lost,
      t.for ?? null,
      t.against ?? null,
      pointsOf(t),
      (t.form ?? []).join(''),
    ]),
  ],
};
