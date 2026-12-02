import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { TennisSpec } from '../../specs/sport.ts';
import { appear, series, tips } from '../shared.ts';
import { faceRows, type FaceRow } from './kit.ts';

const games = (s: TennisSpec) => s.sets.filter((x) => Array.isArray(x) && x.length === 2);
/** Sets won by each player, and the winner of the match when it is over. */
export function setsWon(s: TennisSpec): { won: [number, number]; winner: number } {
  const won: [number, number] = [0, 0];
  for (const [a, b] of games(s)) if (a !== b && Math.max(a, b) >= 6) won[a > b ? 0 : 1]++;
  const winner = s.finished === false || won[0] === won[1] ? -1 : won[0] > won[1] ? 0 : 1;
  return { won, winner };
}
const nameOf = (p: TennisSpec['players'][number] | undefined, i: number) =>
  p ? `${p.name}${p.seed ? ` (${p.seed})` : ''}` : `Player ${i + 1}`;

function draw(c: Ctx, s: TennisSpec): void {
  const F = c.theme.font;
  const players = [0, 1].map((i) => s.players?.[i] ?? { name: `Player ${i + 1}` });
  const colors = players.map((p, i) => c.color(p.name, p.color, i));
  const sets = games(s);
  const { winner } = setsWon(s);
  const g = series(c);
  const rowH = Math.max(16, Math.min(36, c.h / 2 - 10, (c.h - 20) / (s.stats?.length ? 5 : 2.4)));
  const col = Math.max(14, Math.min(34, (c.w * 0.5) / Math.max(1, sets.length)));
  const size = Math.max(10, Math.min(18, rowH * 0.5));
  const right = c.w - 4;
  const left = right - col * sets.length;
  const top = 18;
  const board = svgEl('g', { 'data-part': 'board' }, g);
  svgEl('rect', { x: 0, y: top, width: c.w, height: rowH * 2, rx: 8, fill: c.theme.grid, 'fill-opacity': 0.5 }, board);
  sets.forEach((_, j) =>
    text(c, left + (j + 0.5) * col, 12, String(j + 1), board, {
      anchor: 'middle',
      size: 10,
      fill: c.theme.muted,
    }),
  );
  players.forEach((p, i) => {
    const y = top + i * rowH;
    const mid = y + rowH / 2 + size * 0.36;
    const e = svgEl('g', { 'data-series': p.name }, board);
    svgEl('rect', { x: 4, y: y + rowH * 0.2, width: 4, height: rowH * 0.6, rx: 2, fill: colors[i] }, e);
    let x = 14;
    if (s.serving === i && winner < 0) {
      const r = Math.max(3, size * 0.28);
      svgEl('circle', { cx: x + r, cy: y + rowH / 2, r, fill: '#c6d93b', stroke: '#6b7a12' }, e);
      x += r * 2 + 6;
    }
    const tick = winner === i ? size + 4 : 0;
    text(c, x, mid, fit(nameOf(s.players?.[i], i), left - x - tick - 6, size * 0.86, F), e, {
      size: size * 0.86,
      weight: winner === i ? 800 : 600,
      fill: c.theme.strong,
    });
    if (tick)
      svgEl(
        'path',
        {
          d: `M${left - tick} ${y + rowH / 2}l${size * 0.25} ${size * 0.25}l${size * 0.45} -${size * 0.5}`,
          fill: 'none',
          stroke: '#1f8a5b',
          'stroke-width': 2.5,
          'stroke-linecap': 'round',
        },
        e,
      );
    sets.forEach((set, j) => {
      const mine = set[i];
      const won = mine > set[1 - i];
      const cx = left + (j + 0.5) * col;
      const t = text(c, cx, mid, String(mine), e, {
        anchor: 'middle',
        size,
        weight: won ? 800 : 400,
        fill: won ? c.theme.strong : c.theme.muted,
      });
      const tb = s.tiebreaks?.[j];
      if (tb !== undefined && tb !== null && !won && Math.min(...set) >= 6)
        text(c, cx + size * 0.38, mid - size * 0.45, String(tb), e, { size: size * 0.55, fill: c.theme.muted });
      appear(c, t, 200 + j * 160 + i * 60);
    });
  });
  svgEl(
    'line',
    { x1: 8, x2: c.w - 8, y1: top + rowH, y2: top + rowH, stroke: c.theme.surface, 'stroke-width': 2 },
    board,
  );
  tips(c, board, `${players[0].name} – ${players[1].name}`, [{ name: sets.map((x) => `${x[0]}–${x[1]}`).join(', ') }]);
  const stats: FaceRow[] = (s.stats ?? []).map((d) => {
    const [a, b] = d.values;
    return {
      name: d.name,
      values: [a, b],
      shown: [`${a}${d.unit ?? ''}`, `${b}${d.unit ?? ''}`],
      best: a === b ? -1 : a > b !== !!d.lowerIsBetter ? 0 : 1,
    };
  });
  faceRows(c, g, stats, { names: players.map((p) => p.name), colors }, top + rowH * 2 + 12, c.h - 2);
}

export const tennis: ChartDefinition<TennisSpec> = {
  draw,
  describe: (s) => {
    const { winner } = setsWon(s);
    const score = games(s)
      .map((x) => `${x[0]}–${x[1]}`)
      .join(', ');
    return `${nameOf(s.players?.[0], 0)} against ${nameOf(s.players?.[1], 1)}: ${score}${
      winner >= 0 ? `; ${s.players[winner].name} wins` : ''
    }`;
  },
  table: (s) => [
    ['Player', ...games(s).map((_, j) => `Set ${j + 1}`), ...(s.stats ?? []).map((d) => d.name)],
    ...[0, 1].map((i): Cell[] => [
      s.players?.[i]?.name ?? null,
      ...games(s).map((x) => x[i]),
      ...(s.stats ?? []).map((d) => d.values[i]),
    ]),
  ],
};
