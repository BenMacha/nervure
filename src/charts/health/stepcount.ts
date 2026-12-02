import { isNum, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { barPath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { StepCountSpec } from '../../specs/health.ts';
import { appear, grow, percent, series, tips } from '../shared.ts';
import { check, names, OK, plot, rule, stat } from './kit.ts';

const goalOf = (s: StepCountSpec) => (isNum(s.goal) && s.goal > 0 ? s.goal : 10000);
/** Days in a row, up to the last one, when the goal was reached. */
export function streak(s: StepCountSpec): number {
  const goal = goalOf(s);
  let n = 0;
  for (const d of (s.data ?? []).slice().reverse()) {
    if (!isNum(d.steps) || d.steps < goal) break;
    n++;
  }
  return n;
}

function draw(c: Ctx, s: StepCountSpec): void {
  const list = s.data ?? [];
  const values = list.map((d) => d.steps).filter(isNum);
  if (!values.length) return;
  const goal = goalOf(s);
  const total = values.reduce((a, b) => a + b, 0);
  const reached = values.filter((v) => v >= goal).length;
  const g = series(c);
  const cells: [string, string, string?][] = [
    ['Total', c.fmt(total)],
    ['Daily average', c.fmt(Math.round(total / values.length))],
    ['Goal reached', `${reached} / ${values.length}`, reached ? OK : undefined],
    ['Streak', `${streak(s)} d`],
  ];
  const shown = c.w >= 380 ? cells : cells.slice(1, 3);
  shown.forEach(([label, value, color], i) =>
    stat(c, g, 10 + (i * (c.w - 20)) / shown.length, 12, label, value, color),
  );
  const yd = niceDomain([...values, goal * 1.08], { zero: true, count: Math.max(2, Math.floor(c.h / 60)) });
  const p = plot(c, names(list.length), yd, { x: (i) => list[i]?.label ?? '', top: 44, xGrid: false });
  const band = (p.R - p.L) / list.length;
  const w = Math.max(1, band * 0.62);
  list.forEach((d, i) => {
    if (!isNum(d.steps) || d.steps <= 0) return;
    const hit = d.steps >= goal;
    const top = p.y(Math.min(yd.max, d.steps));
    const e = svgEl(
      'path',
      {
        d: barPath(p.x(i) - w / 2, top, w, p.B - top, Math.min(6, w / 3), 'top'),
        fill: OK,
        'fill-opacity': hit ? 1 : 0.42,
        'data-series': hit ? 'Goal reached' : 'Steps',
      },
      g,
    );
    grow(c, e, p.x(i), p.B, 'Y', i * 50);
    tips(c, e, d.label, [
      { color: OK, name: '', value: c.fmt(d.steps) },
      { name: `${percent(c, d.steps, goal)} of the goal` },
    ]);
    if (hit && w >= 10) {
      const b = svgEl('g', {}, g);
      check(b, p.x(i), top - Math.min(8, w * 0.35) - 3, Math.min(8, w * 0.35), OK);
      appear(c, b, 500 + i * 50);
    }
  });
  rule(c, p, goal, c.theme.strong, `Goal ${c.fmt(goal)}`);
}

export const stepcount: ChartDefinition<StepCountSpec> = {
  draw,
  describe: (s) => {
    const goal = goalOf(s);
    const v = (s.data ?? []).map((d) => d.steps).filter(isNum);
    return `${v.length} days, goal of ${goal} steps reached ${v.filter((x) => x >= goal).length} times, streak ${streak(s)}`;
  },
  table: (s) => [
    ['Day', 'Steps', 'Goal reached'],
    ...(s.data ?? []).map((d): Cell[] => [d.label, d.steps, isNum(d.steps) && d.steps >= goalOf(s) ? 'yes' : 'no']),
  ],
};
