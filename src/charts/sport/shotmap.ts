import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { Shot, ShotMapSpec } from '../../specs/sport.ts';
import { series, tips } from '../shared.ts';
import { box, clamp, halfPitch, pop, sum } from './kit.ts';

const RESULTS = { goal: 'Goal', saved: 'Saved', missed: 'Missed', blocked: 'Blocked' } as const;
const xgOf = (s: Shot) => clamp(s.xg, 0, 1);
const ok = (s: ShotMapSpec) => s.shots.filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y));
const two = (v: number) => (Math.round(v * 100) / 100).toFixed(2);

function draw(c: Ctx, s: ShotMapSpec): void {
  const color = c.color(s.team ?? 'Shots', s.color, 0);
  const shots = ok(s);
  const bottom =
    c.h > 150
      ? legend(c, [
          { name: RESULTS.goal, color },
          { name: `${RESULTS.saved}, ${RESULTS.missed.toLowerCase()}`, color: c.theme.muted },
        ])
      : 0;
  const head = c.h > 120 ? 22 : 0;
  if (head) {
    const goals = shots.filter((d) => d.result === 'goal').length;
    const line = `${s.team ? `${s.team}: ` : ''}${goals} goals · ${shots.length} shots · ${two(sum(shots.map(xgOf)))} xG`;
    text(c, c.w / 2, 14, line, c.svg, { anchor: 'middle', size: 12, weight: 600, fill: c.theme.strong });
  }
  const area = box(c.w - 8, c.h - head - bottom - 10, 68 / 55.5, 4, head + 8);
  const { at, k } = halfPitch(c, area.x, area.y + 3 * (area.w / 68), area.w);
  const g = series(c);
  [...shots]
    .sort((a, b) => xgOf(b) - xgOf(a))
    .forEach((d, i) => {
      const [x, y] = at(clamp(d.x, 0, 100) * 0.68, clamp(d.y, 0, 50) * 1.05);
      const goal = d.result === 'goal';
      const r = Math.max(2.5, Math.sqrt(xgOf(d)) * k * 3.2);
      const e = svgEl(
        'circle',
        {
          cx: x,
          cy: y,
          r,
          fill: goal ? color : '#ffffff',
          'fill-opacity': goal ? 1 : d.result === 'blocked' ? 0.15 : 0.35,
          stroke: goal ? '#ffffff' : d.result === 'blocked' ? '#cfd8dc' : '#ffffff',
          'stroke-width': goal ? 1.6 : 1.2,
          'stroke-dasharray': d.result === 'blocked' ? '2 2' : undefined,
          'data-result': d.result,
        },
        g,
      );
      pop(c, e, x, y, 150 + (d.minute ?? i) * 12);
      tips(c, e, d.player ?? RESULTS[d.result], [
        {
          color: goal ? color : undefined,
          name: RESULTS[d.result],
          value: d.minute !== undefined ? `${d.minute}'` : '',
        },
        { name: 'xG', value: two(xgOf(d)) },
      ]);
      if (s.onItemClick && d.id !== undefined) clickable(e, d.player ?? d.id, () => s.onItemClick?.(d.id!));
    });
}

export const shotmap: ChartDefinition<ShotMapSpec> = {
  draw,
  describe: (s) => {
    const goals = s.shots.filter((d) => d.result === 'goal').length;
    return `${s.team ?? 'Team'}: ${s.shots.length} shots, ${goals} goals, ${two(sum(s.shots.map(xgOf)))} expected goals`;
  },
  table: (s) => [
    ['Minute', 'Player', 'Result', 'xG', 'Across', 'From goal'],
    ...ok(s).map((d): Cell[] => [d.minute ?? null, d.player ?? null, d.result, xgOf(d), d.x, d.y]),
  ],
};
