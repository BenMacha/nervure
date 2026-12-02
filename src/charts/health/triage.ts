import { inkOn, isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { TriageSpec } from '../../specs/health.ts';
import { appear, grow, series, tips } from '../shared.ts';
import { ALERT, clamp, HIGH, LOW, OK, person } from './kit.ts';

const NAMES = ['Immediate', 'Very urgent', 'Urgent', 'Standard', 'Not urgent'];
const COLORS = [ALERT, HIGH, '#e9c23b', OK, LOW];
const levels = (s: TriageSpec) => (s.data ?? []).filter((d) => isNum(d.level)).sort((a, b) => a.level - b.level);
const nameOf = (d: TriageSpec['data'][number]) => d.name ?? NAMES[clamp(Math.round(d.level), 1, 5) - 1];

function draw(c: Ctx, s: TriageSpec): void {
  const list = levels(s);
  if (!list.length) return;
  const F = c.theme.font;
  const T = 18;
  const rh = Math.min(46, (c.h - T - 2) / list.length);
  const nameW = Math.min(150, c.w * 0.3);
  const waitW = clamp(c.w * 0.36, 110, 200);
  const px = nameW + 6;
  const pw = c.w - nameW - waitW - 16;
  const wx = c.w - waitW - 4;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  text(c, px, T - 6, 'Waiting', back, { size: 10, fill: c.theme.muted });
  text(c, wx, T - 6, 'Median wait / target', back, { size: 10, fill: c.theme.muted });
  const g = series(c);
  list.forEach((d, i) => {
    const color = d.color ?? COLORS[clamp(Math.round(d.level), 1, 5) - 1];
    const y = T + i * rh;
    const mid = y + rh / 2;
    const row = svgEl('g', { 'data-series': nameOf(d) }, g);
    svgEl('rect', { x: 0, y: y + 1, width: c.w, height: rh - 2, rx: 6, fill: color, 'fill-opacity': 0.08 }, row);
    const chip = Math.max(4, Math.min(24, rh - 8));
    svgEl('rect', { x: 4, y: mid - chip / 2, width: chip, height: chip, rx: 5, fill: color }, row);
    text(c, 4 + chip / 2, mid + 4.5, String(d.level), row, {
      anchor: 'middle',
      size: Math.min(13, chip * 0.6),
      weight: 800,
      fill: inkOn(color),
    });
    text(c, chip + 10, mid + 4, fit(nameOf(d), nameW - chip - 8, 12, F), row, {
      size: 12,
      weight: 600,
      fill: c.theme.strong,
    });
    // People waiting, then the count of those who do not fit.
    const waiting = isNum(d.waiting) ? Math.max(0, Math.round(d.waiting)) : 0;
    const size = Math.max(8, Math.min(22, rh * 0.62));
    const step = size * 0.62;
    const room = Math.max(0, Math.floor((pw - 30) / step));
    const shown = waiting > room ? room : waiting;
    for (let k = 0; k < shown; k++) {
      const p = svgEl('g', {}, row);
      person(p, px + step * (k + 0.5), mid + size / 2, size, color);
      appear(c, p, Math.min(900, i * 80 + k * 30), 200);
    }
    text(c, px + step * shown + 4, mid + 4, shown < waiting ? `+${waiting - shown}` : String(waiting), row, {
      size: 12,
      weight: 700,
      fill: c.theme.strong,
    });
    // The wait against its target: the target sits at two thirds of the bar.
    const wait = isNum(d.wait) ? Math.max(0, d.wait) : 0;
    const target = isNum(d.target) && d.target > 0 ? d.target : 1;
    const late = wait > target;
    const bw = waitW - 78;
    const bar = svgEl(
      'rect',
      {
        x: wx,
        y: mid - 4,
        width: Math.max(1, Math.min(1, wait / (target * 1.5)) * bw),
        height: 8,
        rx: 4,
        fill: late ? ALERT : color,
      },
      row,
    );
    grow(c, bar, wx, mid, 'X', 300 + i * 80);
    svgEl('rect', { x: wx, y: mid - 4, width: bw, height: 8, rx: 4, fill: 'none', stroke: c.theme.grid }, row);
    svgEl(
      'line',
      { x1: wx + bw / 1.5, x2: wx + bw / 1.5, y1: mid - 8, y2: mid + 8, stroke: c.theme.strong, 'stroke-width': 2 },
      row,
    );
    text(c, c.w - 6, mid + 4, `${c.fmt(Math.round(wait))}/${c.fmt(target)} min`, row, {
      anchor: 'end',
      size: 12,
      weight: 700,
      fill: late ? ALERT : c.theme.label,
    });
    tips(c, row, `${d.level} · ${nameOf(d)}`, [
      { color, name: 'Waiting', value: c.fmt(waiting) },
      { name: 'Median wait', value: `${c.fmt(Math.round(wait))} min` },
      { name: 'Target', value: `${c.fmt(target)} min` },
    ]);
  });
}

export const triage: ChartDefinition<TriageSpec> = {
  draw,
  describe: (s) =>
    levels(s)
      .map((d) => `${nameOf(d)}: ${d.waiting} waiting, ${d.wait} min for a target of ${d.target}`)
      .join('; '),
  table: (s) => [
    ['Level', 'Name', 'Waiting', 'Median wait', 'Target'],
    ...levels(s).map((d): Cell[] => [d.level, nameOf(d), d.waiting, d.wait, d.target]),
  ],
};
