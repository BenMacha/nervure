import { clickable, inkOn, legend, SIZE, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { labelStride } from '../../../core/scale.ts';
import type { DelaysSpec } from '../../../specs/themes-living.ts';
import { appear, series, tips } from '../../shared.ts';
import { BAD, fin, GOOD, HIGH, label, nothing, num, pc, WATCH } from './kit.ts';

const BANDS = ['On time', '1 to {late} min', '{late} to 15 min', 'Over 15 min'];
const COLORS = [GOOD, WATCH, HIGH, BAD];
const lateOf = (s: DelaysSpec) => Math.max(1, fin(s.late, 5));
const bandOf = (v: number, late: number) => (v < 1 ? 0 : v < late ? 1 : v < 15 ? 2 : 3);
const names = (late: number) => BANDS.map((b) => b.replace('{late}', String(late)));
/** Share of the hours of a line that are not late. */
function punctual(delays: (number | null)[], late: number): number | null {
  const run = delays.filter((v): v is number => v != null && Number.isFinite(v));
  return run.length ? (run.filter((v) => v < late).length / run.length) * 100 : null;
}

function draw(c: Ctx, s: DelaysSpec): void {
  const lines = s.lines ?? [];
  const hours = s.hours ?? [];
  const cols = Math.max(hours.length, ...lines.map((l) => l.delays?.length ?? 0), 0);
  if (!lines.length || !cols) {
    nothing(c);
    return;
  }
  const late = lateOf(s);
  const F = c.theme.font;
  const bottom =
    c.w >= 200 && c.h >= 120
      ? legend(
          c,
          names(late).map((name, i) => ({ name, color: COLORS[i] })),
        )
      : 0;
  const side = c.w >= 300;
  const nameW = Math.min(c.w * 0.3, 20 + Math.max(...lines.map((l) => textWidth(l.name, 11, F) + 12)));
  const L = 6 + nameW;
  const R = c.w - (side ? 64 : 6);
  const T0 = c.h >= 100 ? 20 : 4;
  const B = Math.max(T0 + 4, c.h - bottom - 4);
  const cw = Math.max(1, (R - L) / cols);
  const ch = Math.max(1, Math.min(34, (B - T0) / lines.length));
  // the grid in the middle of the room left
  const T = T0 + Math.max(0, (B - T0 - ch * lines.length) / 2);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const every = labelStride(cols, R - L, 8 + Math.max(...hours.map((h) => textWidth(h, 11, F)), 0));
  if (T0 > 10)
    hours.forEach((h, j) => {
      if (j % every === 0)
        text(c, L + (j + 0.5) * cw, T - 6, h, back, { anchor: 'middle', size: 11, fill: c.theme.muted });
    });
  if (side && T0 > 10) text(c, c.w - 4, T - 6, 'On time', back, { anchor: 'end', size: 11, fill: c.theme.muted });
  const g = series(c);
  const gap = cw > 8 ? 1.5 : 0.5;
  lines.forEach((line, i) => {
    const y = T + i * ch;
    const color = c.color(line.name, line.color, i);
    // the name of the line on a pill of its colour
    const pw = Math.min(nameW - 6, textWidth(line.name, 11, F) + 12);
    if (ch >= 12) {
      svgEl('rect', { x: L - 6 - pw, y: y + ch / 2 - 9, width: pw, height: 18, rx: 9, fill: color }, back);
      label(c, L - 6 - pw / 2, y + ch / 2 + 4, fit(line.name, pw - 6, 11, F), back, {
        anchor: 'middle',
        size: 11,
        weight: 700,
        fill: inkOn(color),
      });
    }
    const row = svgEl('g', { 'data-series': line.name }, g);
    for (let j = 0; j < cols; j++) {
      const v = line.delays?.[j];
      const known = v != null && Number.isFinite(v);
      const b = known ? bandOf(v, late) : -1;
      const e = svgEl(
        'rect',
        {
          x: L + j * cw + gap / 2,
          y: y + gap / 2,
          width: Math.max(0.5, cw - gap),
          height: Math.max(0.5, ch - gap),
          rx: Math.min(4, cw / 5),
          fill: b < 0 ? c.theme.grid : COLORS[b],
          'fill-opacity': b < 0 ? 0.5 : 0.92,
        },
        row,
      );
      appear(c, e, j * 18 + i * 40, 300);
      tips(c, e, `${line.name}, ${hours[j] ?? j + 1}`, [
        known
          ? { color: COLORS[b], name: names(late)[b], value: `${num(c, v, 1)} min` }
          : { name: 'No service', value: '' },
      ]);
      if (s.onItemClick) clickable(e, line.name, () => s.onItemClick!(line.name));
    }
    const p = punctual(line.delays ?? [], late);
    if (side && p != null && ch >= 10)
      text(c, c.w - 4, y + ch / 2 + 4, pc(c, Math.round(p)), g, {
        anchor: 'end',
        size: Math.min(SIZE, ch * 0.7),
        weight: 700,
        fill: p >= 90 ? GOOD : p >= 75 ? c.theme.strong : BAD,
      });
  });
}

export const delays: ChartDefinition<DelaysSpec> = {
  draw,
  describe: (s) => {
    const late = lateOf(s);
    const ranked = (s.lines ?? [])
      .map((l) => ({ name: l.name, p: punctual(l.delays ?? [], late) }))
      .filter((l) => l.p != null)
      .sort((a, b) => a.p! - b.p!);
    if (!ranked.length) return 'Delays, no data';
    return `Delays of ${ranked.length} lines by hour; least punctual: ${ranked[0].name}, ${Math.round(ranked[0].p!)} % on time`;
  },
  table: (s) => [
    ['Line', ...(s.hours ?? []), 'On time %'],
    ...(s.lines ?? []).map((l): Cell[] => {
      const p = punctual(l.delays ?? [], lateOf(s));
      return [l.name, ...(s.hours ?? []).map((_, j) => l.delays?.[j] ?? null), p == null ? null : Math.round(p)];
    }),
  ],
};
