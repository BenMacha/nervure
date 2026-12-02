import { legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { labelStride } from '../../core/scale.ts';
import type { DoseState, MedicationSpec } from '../../specs/health.ts';
import { appear, series, tips } from '../shared.ts';
import { ALERT, capsule, OK, WATCH } from './kit.ts';

type State = Exclude<DoseState, null>;
const STATES: State[] = ['taken', 'late', 'missed', 'skipped'];
const WORDS: Record<State, string> = { taken: 'Taken', late: 'Taken late', missed: 'Missed', skipped: 'Skipped' };
/** Doses taken (on time or late) among the doses due; skipped doses are not counted. */
export function adherence(states: DoseState[]): number | null {
  const due = states.filter((k) => k === 'taken' || k === 'late' || k === 'missed').length;
  return due ? states.filter((k) => k === 'taken' || k === 'late').length / due : null;
}
const nameOf = (d: MedicationSpec['data'][number]) => (d.time ? `${d.name} · ${d.time}` : d.name);

function draw(c: Ctx, s: MedicationSpec): void {
  const days = s.days ?? [];
  const rows = s.data ?? [];
  if (!days.length || !rows.length) return;
  const F = c.theme.font;
  const word = (k: State) => s.labels?.[k] ?? WORDS[k];
  const color = (k: State) => (k === 'taken' ? OK : k === 'late' ? WATCH : k === 'missed' ? ALERT : c.theme.muted);
  const lh = legend(
    c,
    STATES.map((k) => ({ name: word(k), color: color(k) })),
  );
  const score = c.w >= 280;
  const L = 10 + Math.min(c.w * 0.34, 170, Math.max(...rows.map((d) => textWidth(nameOf(d), 12, F))));
  const R = c.w - (score ? 46 : 6);
  const T = 22;
  const B = c.h - lh - 2;
  const cw = (R - L) / days.length;
  const rh = Math.max(4, (B - T) / rows.length);
  const w = Math.max(4, Math.min(cw * 0.72, 28, rh * 1.4));
  const h = Math.max(3, Math.min(w * 0.46, rh * 0.6));
  // Times under the names, for every row, when one name and its time do not fit on a line.
  const two = rh >= 30 && rows.some((d) => d.time && fit(nameOf(d), L - 12, 12, F) !== nameOf(d));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const every = labelStride(days.length, R - L, 6 + Math.max(...days.map((d) => textWidth(d, 11, F))));
  days.forEach((d, i) => {
    if (i % every === 0)
      text(c, L + (i + 0.5) * cw, T - 8, fit(d, cw * every, 11, F), back, { anchor: 'middle', size: 11, weight: 600 });
  });
  if (score) text(c, c.w - 4, T - 8, '%', back, { anchor: 'end', size: 11, fill: c.theme.muted });
  const g = series(c);
  rows.forEach((d, j) => {
    const y = T + (j + 0.5) * rh;
    if (j % 2 === 0)
      svgEl('rect', { x: 0, y: T + j * rh, width: c.w, height: rh, fill: c.theme.grid, 'fill-opacity': 0.35 }, back);
    if (rh >= 10) {
      const label = text(c, L - 8, y + 4, '', back, { anchor: 'end' });
      const full = nameOf(d);
      const shown = fit(full, L - 12, 12, F);
      if (d.time && shown === full && !two) {
        svgEl('tspan', {}, label, `${d.name} `);
        svgEl('tspan', { fill: c.theme.muted }, label, `· ${d.time}`);
      } else if (d.time && rh >= 30) {
        label.textContent = fit(d.name, L - 12, 12, F);
        label.setAttribute('y', String(y - 2));
        text(c, L - 8, y + 12, d.time, back, { anchor: 'end', size: 11, fill: c.theme.muted });
      } else label.textContent = shown;
    }
    days.forEach((day, i) => {
      const k = d.states?.[i] ?? null;
      const x = L + (i + 0.5) * cw;
      const e = k
        ? capsule(g, x, y, w, h, k === 'taken' ? (d.color ?? OK) : color(k), k === 'taken' || k === 'late')
        : capsule(g, x, y, w, h, c.theme.muted, false, true);
      if (k === 'missed') {
        const q = h * 0.32;
        svgEl(
          'path',
          {
            d: `M${x - q} ${y - q}L${x + q} ${y + q}M${x + q} ${y - q}L${x - q} ${y + q}`,
            stroke: ALERT,
            'stroke-width': 1.6,
            'stroke-linecap': 'round',
          },
          e,
        );
      }
      if (k === 'skipped')
        svgEl('path', { d: `M${x - w * 0.22} ${y}H${x + w * 0.22}`, stroke: c.theme.muted, 'stroke-width': 1.5 }, e);
      if (k) e.setAttribute('data-series', k);
      if (k === null) e.setAttribute('opacity', '0.6');
      appear(c, e, Math.min(900, i * 60 + j * 30), 300);
      tips(c, e, d.name, [
        { color: k ? color(k) : undefined, name: d.time ? `${day} ${d.time}` : day, value: k ? word(k) : '–' },
      ]);
    });
    const a = adherence(d.states ?? []);
    if (score && a !== null && rh >= 10)
      text(c, c.w - 4, y + 4, `${Math.round(a * 100)}`, g, {
        anchor: 'end',
        size: 12,
        weight: 700,
        fill: a >= 0.9 ? OK : a >= 0.75 ? WATCH : ALERT,
      });
  });
}

export const medication: ChartDefinition<MedicationSpec> = {
  draw,
  describe: (s) =>
    (s.data ?? [])
      .map((d) => {
        const a = adherence(d.states ?? []);
        return `${nameOf(d)}: ${a === null ? 'no dose due' : `${Math.round(a * 100)} % taken`}`;
      })
      .join(', '),
  table: (s) => [
    ['Medicine', 'Time', ...(s.days ?? [])],
    ...(s.data ?? []).map((d): Cell[] => [
      d.name,
      d.time ?? '',
      ...(s.days ?? []).map((_, i) => d.states?.[i] ?? null),
    ]),
  ],
};
