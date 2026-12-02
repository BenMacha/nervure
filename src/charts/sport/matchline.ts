import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { MatchEventKind, MatchLineSpec } from '../../specs/sport.ts';
import { series, tips, trace } from '../shared.ts';
import { ball, card, pop, versus } from './kit.ts';

const NAMES: Record<MatchEventKind, string> = {
  goal: 'Goal',
  penalty: 'Penalty goal',
  owngoal: 'Own goal',
  miss: 'Penalty missed',
  yellow: 'Yellow card',
  red: 'Red card',
  sub: 'Substitution',
};
const scores = (k: MatchEventKind) => k === 'goal' || k === 'penalty' || k === 'owngoal';
const ok = (s: MatchLineSpec) => s.events.filter((e) => Number.isFinite(e.minute)).sort((a, b) => a.minute - b.minute);
/** The score at the end; an own goal counts for the other team. */
export function finalScore(s: MatchLineSpec): [number, number] {
  const score: [number, number] = [0, 0];
  for (const e of s.events) if (scores(e.kind)) score[(e.team === 'home') !== (e.kind === 'owngoal') ? 0 : 1]++;
  return score;
}

function icon(c: Ctx, parent: Element, kind: MatchEventKind, x: number, y: number, r: number): void {
  if (kind === 'yellow' || kind === 'red') card(parent, x, y, r * 2.1, kind === 'red' ? '#d62f3a' : '#f2c230');
  else if (kind === 'sub') {
    const a = r * 0.9;
    svgEl(
      'path',
      {
        d: `M${x - a * 0.5} ${y + a}V${y - a * 0.3}l-${a * 0.45} ${a * 0.45}m${a * 0.45}-${a * 0.45}l${a * 0.45} ${a * 0.45}`,
        stroke: '#1f8a5b',
        'stroke-width': 1.8,
        fill: 'none',
        'stroke-linecap': 'round',
      },
      parent,
    );
    svgEl(
      'path',
      {
        d: `M${x + a * 0.5} ${y - a}V${y + a * 0.3}l-${a * 0.45} -${a * 0.45}m${a * 0.45} ${a * 0.45}l${a * 0.45} -${a * 0.45}`,
        stroke: '#c8384f',
        'stroke-width': 1.8,
        fill: 'none',
        'stroke-linecap': 'round',
      },
      parent,
    );
  } else if (kind === 'miss') {
    svgEl('circle', { cx: x, cy: y, r, fill: 'none', stroke: c.theme.muted, 'stroke-width': 1.5 }, parent);
    svgEl(
      'path',
      { d: `M${x - r * 0.5} ${y - r * 0.5}l${r} ${r}m0 -${r}l-${r} ${r}`, stroke: c.theme.muted, 'stroke-width': 1.5 },
      parent,
    );
  } else {
    ball(parent, x, y, r);
    if (kind === 'owngoal')
      svgEl('circle', { cx: x, cy: y, r: r + 2, fill: 'none', stroke: '#c8384f', 'stroke-width': 1.5 }, parent);
    if (kind === 'penalty') text(c, x + r + 1, y - r + 3, 'P', parent, { size: 8, weight: 800, fill: c.theme.strong });
  }
}

function draw(c: Ctx, s: MatchLineSpec): void {
  const F = c.theme.font;
  const sides = [s.home, s.away];
  const colors = sides.map((t, i) => c.color(t.name, t.color, i));
  const events = ok(s);
  const [h, a] = finalScore(s);
  const g = series(c);
  versus(c, g, sides, colors, 16, `${h} – ${a}`);
  const length = Math.max(s.length ?? 90, ...events.map((e) => e.minute));
  const L = 14;
  const R = c.w - 14;
  const M = 24 + (c.h - 24) / 2;
  const x = (m: number) => L + (Math.max(0, m) / length) * (R - L);
  const r = Math.max(4, Math.min(9, (c.h - 40) / 18));
  const gap = r * 3.2;
  const band = Math.max(0, Math.min((c.h - 30) / 2, 26 + r + 3 * gap));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  [0, 1].forEach((k) =>
    svgEl(
      'rect',
      {
        x: 0,
        y: k ? M : M - band,
        width: c.w,
        height: band,
        rx: 6,
        fill: colors[k],
        'fill-opacity': 0.06,
      },
      back,
    ),
  );
  trace(c, svgEl('line', { x1: L, x2: R, y1: M, y2: M, stroke: c.theme.muted, 'stroke-width': 2 }, back), 0, 700);
  for (let m = 0; m <= length; m += 15) {
    const half = m === 45;
    svgEl(
      'line',
      {
        x1: x(m),
        x2: x(m),
        y1: M - (half ? 30 : 3),
        y2: M + 3,
        stroke: c.theme.muted,
        'stroke-dasharray': half ? '3 3' : undefined,
      },
      back,
    );
    if (R - L > 200 || m % 45 === 0)
      text(c, x(m), M + 14, half ? 'HT' : `${m}'`, back, {
        anchor: 'middle',
        size: 9,
        fill: c.theme.muted,
      });
  }
  const room = (c.h - 24) / 2 - 12;
  const levels: Record<string, number[]> = { home: [], away: [] };
  events.forEach((e, i) => {
    const px = x(e.minute);
    const label =
      scores(e.kind) && c.w > 260 ? fit(`${e.player.split(' ').at(-1) ?? e.player} ${e.minute}'`, 100, 11, F) : '';
    const lw = label ? textWidth(label, 11, F) + 6 : 0;
    const left = px + r + lw > c.w - 2;
    const w = r * 2 + lw + 4;
    const used = levels[e.team] ?? (levels[e.team] = []);
    const start = left ? px - r - lw - 2 : px - r;
    let level = used.findIndex((end) => end < start);
    if (level < 0) level = used.length;
    used[level] = left ? px + r + 2 : px + w;
    const up = e.team === 'home' ? -1 : 1;
    const dy = 14 + r + level * gap;
    if (dy > room) return;
    const py = M + up * dy;
    const color = colors[e.team === 'home' ? 0 : 1];
    const mark = svgEl('g', { 'data-kind': e.kind }, g);
    svgEl('line', { x1: px, x2: px, y1: M, y2: py - up * r, stroke: color, 'stroke-opacity': 0.6 }, mark);
    icon(c, mark, e.kind, px, py, r);
    if (label)
      text(c, left ? px - r - 4 : px + r + 4, py + 4, label, mark, {
        anchor: left ? 'end' : 'start',
        size: 11,
        weight: 600,
        fill: c.theme.strong,
      });
    pop(c, mark, px, M, 300 + i * 90);
    tips(c, mark, `${e.minute}' ${e.player}`, [
      { color, name: NAMES[e.kind], value: sides[e.team === 'home' ? 0 : 1].name },
      ...(e.detail ? [{ name: e.detail }] : []),
    ]);
  });
}

export const matchline: ChartDefinition<MatchLineSpec> = {
  draw,
  describe: (s) => {
    const [h, a] = finalScore(s);
    const goals = ok(s).filter((e) => scores(e.kind));
    return `${s.home.name} ${h}, ${s.away.name} ${a}${goals.length ? `; goals: ${goals.map((e) => `${e.player} ${e.minute}'`).join(', ')}` : ''}`;
  },
  table: (s) => [
    ['Minute', 'Team', 'Event', 'Player', 'Detail'],
    ...ok(s).map((e): Cell[] => [
      e.minute,
      e.team === 'home' ? s.home.name : s.away.name,
      NAMES[e.kind],
      e.player,
      e.detail ?? null,
    ]),
  ],
};
