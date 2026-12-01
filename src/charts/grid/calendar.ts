import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { CalendarSpec } from '../../specs/grid.ts';
import { series, appear, tips, row } from '../shared.ts';

const DAY = 86400000;
const parse = (d: string): number => Date.parse(`${d}T00:00:00Z`);

function draw(c: Ctx, s: CalendarSpec): void {
  const values = new Map(s.data.map((d) => [parse(d.date), d.value]));
  const days = [...values.keys()].filter(Number.isFinite);
  if (!days.length) return;
  const first = s.firstDay ?? 1;
  const weekday = (t: number) => (new Date(t).getUTCDay() - first + 7) % 7;
  const from = Math.min(...days) - weekday(Math.min(...days)) * DAY;
  const to = Math.max(...days);
  const weeks = Math.floor((to - from) / DAY / 7) + 1;
  const L = 34;
  const cell = Math.max(2, Math.min((c.w - L) / weeks, (c.h - 20) / 7));
  const color = c.color('calendar', s.color, 2);
  const most = Math.max(1, ...s.data.map((d) => d.value));
  const top = Math.max(16, (c.h - cell * 7) / 2);
  const g = series(c);
  const month = (t: number) => new Date(t).toLocaleDateString(c.locale, { month: 'short', timeZone: 'UTC' });
  let lastX = -Infinity;
  let lastMonth = -1;
  [0, 2, 4].forEach((d) => {
    if (cell > 8)
      text(
        c,
        L - 6,
        top + (d + 0.5) * cell + 4,
        new Date(from + d * DAY).toLocaleDateString(c.locale, { weekday: 'short', timeZone: 'UTC' }),
        g,
        { anchor: 'end', size: 10, fill: c.theme.muted },
      );
  });
  for (let t = from; t <= to; t += DAY) {
    const week = Math.floor((t - from) / DAY / 7);
    const x = L + week * cell;
    const y = top + weekday(t) * cell;
    const m = new Date(t).getUTCMonth();
    if (m !== lastMonth) {
      if (x - lastX > 30) {
        text(c, x, top - 6, month(t), g, { size: 10, fill: c.theme.muted });
        lastX = x;
      }
      lastMonth = m;
    }
    const v = values.get(t);
    const e = svgEl(
      'rect',
      {
        x: x + 0.75,
        y: y + 0.75,
        width: cell - 1.5,
        height: cell - 1.5,
        rx: Math.min(3, cell * 0.18),
        fill: v ? color : c.theme.grid,
        'fill-opacity': v ? 0.2 + 0.8 * (Math.max(0, v) / most) : 0.5,
      },
      g,
    );
    appear(c, e, Math.min(900, week * 16), 250);
    tips(
      c,
      e,
      new Date(t).toLocaleDateString(c.locale, { dateStyle: 'medium', timeZone: 'UTC' }),
      v === undefined ? [] : [row(c, color, '', v)],
    );
  }
}

export const calendar: ChartDefinition<CalendarSpec> = {
  draw,
  describe: (s) => `${s.data.length} days`,
  table: (s) => [['Date', 'Value'], ...s.data.map((d) => [d.date, d.value])],
};
