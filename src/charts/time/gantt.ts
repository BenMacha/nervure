import { clickable, hover, inkOn, isNum, text, type Ctx, type Row } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { GanttSpec, GanttTask } from '../../specs/time.ts';
import { dateTicks } from '../basic/timeline.ts';
import { appear, arrow, series, trace } from '../shared.ts';

const DAY = 86400000;
/** A time in milliseconds, from a number or a date written as text. */
export const toTime = (t: number | string | undefined): number =>
  typeof t === 'number' ? t : typeof t === 'string' ? Date.parse(t) : NaN;
const span = (t: GanttTask): [number, number] => {
  const a = toTime(t.start);
  const b = toTime(t.end);
  return [a, Number.isFinite(b) ? Math.max(a, b) : a];
};
/** Mondays for a plan of a few weeks, first days of months beyond. */
function ticks(from: number, to: number, count: number): number[] {
  if (to - from > 100 * DAY) return dateTicks(from, to, count);
  const weeks = Math.max(1, Math.ceil((to - from) / (7 * DAY) / count));
  const d = new Date(from);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + ((8 - d.getDay()) % 7));
  const out: number[] = [];
  for (let t = d.getTime(); t <= to && out.length < 60; t += weeks * 7 * DAY) out.push(t);
  return out;
}
const iso = (t: number) => (Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : '');

function draw(c: Ctx, s: GanttSpec): void {
  const tasks = s.tasks ?? [];
  const n = tasks.length;
  if (!n) return;
  const F = c.theme.font;
  const date =
    s.formatDate ?? ((t: number) => new Date(t).toLocaleDateString(c.locale, { day: 'numeric', month: 'short' }));
  const today = toTime(s.today);
  const times = [...tasks.flatMap(span), today].filter(Number.isFinite);
  if (!times.length) return;
  const pad = Math.max(DAY, (Math.max(...times) - Math.min(...times)) * 0.04);
  const lo = Math.min(...times) - pad;
  const hi = Math.max(...times) + pad;
  const names = tasks.map((t) => t.name);
  const L = 10 + Math.min(s.labelWidth ?? 200, c.w * 0.32, Math.max(0, ...names.map((r) => textWidth(r, 11, F))));
  const R = c.w - 10;
  const T = Number.isFinite(today) ? 18 : 4;
  const B = c.h - 24;
  const H = Math.max(0, (B - T) / n);
  const x = (t: number) => L + ((t - lo) / (hi - lo)) * (R - L);
  const mid = (i: number) => T + (i + 0.5) * H;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  ticks(lo, hi, Math.max(1, Math.floor((R - L) / 80))).forEach((t) => {
    svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back);
    text(c, x(t), B + 17, date(t), back, { anchor: 'middle', size: 11 });
  });
  names.forEach((r, i) => {
    if (H < 9) return;
    const t = text(c, L - 8, mid(i) + 4, fit(r, L - 10, 11, F), back, { anchor: 'end', size: 11 });
    if (t.textContent !== r) svgEl('title', {}, t, r);
  });
  const index = new Map(tasks.map((t, i) => [t.id, i]));
  const colors = tasks.map((t, i) => c.color(t.name, t.color, i));
  const bar = Math.max(2, Math.min(22, H * 0.56));
  const edge = (i: number, end: boolean) => {
    const [a, b] = span(tasks[i]);
    return a === b ? x(a) + (end ? 1 : -1) * Math.min(8, bar / 2 + 1) : x(end ? b : a);
  };
  // links first, under the bars
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const head = arrow(c, c.theme.muted);
  let k = 0;
  tasks.forEach((t, j) => {
    for (const id of t.after ?? []) {
      const i = index.get(id);
      if (i === undefined || i === j || !span(tasks[i]).every(Number.isFinite) || !Number.isFinite(span(t)[0]))
        continue;
      const x1 = edge(i, true);
      const x2 = edge(j, false);
      const y1 = mid(i);
      const y2 = mid(j);
      const turn = x1 + 6;
      const d =
        x2 - 6 >= turn
          ? `M${x1} ${y1}H${turn}V${y2}H${x2 - 1}`
          : `M${x1} ${y1}H${turn}V${(y1 + y2) / 2}H${x2 - 10}V${y2}H${x2 - 1}`;
      const e = svgEl(
        'path',
        {
          d,
          fill: 'none',
          stroke: c.theme.muted,
          'stroke-width': 1.3,
          'stroke-linejoin': 'round',
          'marker-end': head,
          'data-link': `${id}>${t.id}`,
        },
        links,
      );
      trace(c, e, 500 + Math.min(600, k++ * 60), 400);
    }
  });
  const g = series(c);
  tasks.forEach((t, i) => {
    const [a, b] = span(t);
    if (!Number.isFinite(a)) return;
    const color = colors[i];
    const y = mid(i);
    const e = svgEl('g', { 'data-series': t.name }, g);
    const done = isNum(t.progress) ? Math.max(0, Math.min(1, t.progress)) : null;
    if (a === b) {
      const r = Math.min(8, bar / 2 + 1);
      svgEl(
        'path',
        {
          d: `M${x(a)} ${y - r}L${x(a) + r} ${y}L${x(a)} ${y + r}L${x(a) - r} ${y}Z`,
          fill: color,
          stroke: c.theme.halo,
          'stroke-width': 1.5,
        },
        e,
      );
      e.setAttribute('data-milestone', 'true');
    } else {
      const w = Math.max(3, x(b) - x(a));
      const rx = Math.min(4, w / 2, bar / 2);
      svgEl(
        'rect',
        { x: x(a), y: y - bar / 2, width: w, height: bar, rx, fill: color, 'fill-opacity': done === null ? 1 : 0.35 },
        e,
      );
      if (done !== null && done > 0)
        svgEl('rect', { x: x(a), y: y - bar / 2, width: Math.max(1, w * done), height: bar, rx, fill: color }, e);
      const label = done !== null ? `${Math.round(done * 100)} %` : '';
      if (label && w > textWidth(label, 10, F) + 8 && bar >= 13)
        text(c, x(a) + 5, y + 3.5, label, e, {
          size: 10,
          weight: 700,
          fill: w * done! > textWidth(label, 10, F) + 8 ? inkOn(color) : c.theme.strong,
        }).setAttribute('pointer-events', 'none');
    }
    if (c.anim) {
      e.style.transformOrigin = `${x(a)}px ${y}px`;
      c.animate(
        e,
        [{ transform: a === b ? 'scale(0)' : 'scaleX(0)' }, { transform: 'none' }],
        450,
        Math.min(500, i * 40),
      );
    }
    const rows: Row[] = [{ color, name: a === b ? date(a) : `${date(a)} – ${date(b)}` }];
    if (a !== b) rows.push({ name: 'Days', value: String(Math.round((b - a) / DAY)) });
    if (done !== null) rows.push({ name: 'Done', value: `${Math.round(done * 100)} %` });
    const before = (t.after ?? []).map((id) => tasks[index.get(id) ?? -1]?.name).filter(Boolean);
    if (before.length) rows.push({ name: 'After', value: before.join(', ') });
    hover(
      c,
      e,
      (px, py) => {
        e.setAttribute('opacity', '0.85');
        c.tip(px, py, t.name, rows);
      },
      () => e.removeAttribute('opacity'),
    );
    if (s.onItemClick) clickable(e, t.name, () => s.onItemClick!(t.id));
  });
  if (Number.isFinite(today)) {
    const tx = x(today);
    const line = svgEl(
      'line',
      {
        x1: tx,
        x2: tx,
        y1: T - 4,
        y2: B,
        stroke: c.color('today', undefined, 1),
        'stroke-width': 1.5,
        'stroke-dasharray': '4 3',
        'pointer-events': 'none',
        'data-part': 'today',
      },
      c.svg,
    );
    appear(c, line, 600);
    const label = s.todayLabel ?? 'Today';
    const w = textWidth(label, 10, F);
    text(c, Math.max(L + w / 2, Math.min(R - w / 2, tx)), 11, label, c.svg, {
      anchor: 'middle',
      size: 10,
      weight: 700,
      fill: c.color('today', undefined, 1),
    });
  }
}

export const gantt: ChartDefinition<GanttSpec> = {
  draw,
  describe: (s) => {
    const tasks = s.tasks ?? [];
    const links = tasks.reduce((all, t) => all + (t.after?.length ?? 0), 0);
    const miles = tasks.filter((t) => {
      const [a, b] = span(t);
      return a === b;
    }).length;
    return `Gantt chart of ${tasks.length} tasks, ${miles} milestones, ${links} links: ${tasks.map((t) => t.name).join(', ')}`;
  },
  table: (s) => [
    ['Id', 'Task', 'Start', 'End', 'Progress', 'After'],
    ...(s.tasks ?? []).map((t) => {
      const [a, b] = span(t);
      return [t.id, t.name, iso(a), iso(b), isNum(t.progress) ? t.progress : null, (t.after ?? []).join(' ')];
    }),
  ],
};
