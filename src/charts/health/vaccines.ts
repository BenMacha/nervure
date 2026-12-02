import { legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { labelStride } from '../../core/scale.ts';
import type { VaccinesSpec, VaccineDose } from '../../specs/health.ts';
import { appear, series, tips } from '../shared.ts';
import { ALERT, check, OK } from './kit.ts';

const WORDS = ['Given', 'Late', 'To come'];
/** 0 given, 1 late, 2 to come. */
export const doseState = (d: VaccineDose, today?: number): number =>
  d.given ? 0 : today !== undefined && d.month <= today ? 1 : 2;

function draw(c: Ctx, s: VaccinesSpec): void {
  const cols = (s.ages ?? []).slice().sort((a, b) => a.month - b.month);
  const rows = s.data ?? [];
  if (!cols.length || !rows.length) return;
  const F = c.theme.font;
  const muted = c.theme.muted;
  const lh = legend(c, [
    { name: WORDS[0], color: OK },
    { name: WORDS[1], color: ALERT },
    { name: WORDS[2], color: muted },
  ]);
  const today = s.today;
  const L = 10 + Math.min(c.w * 0.32, 130, Math.max(...rows.map((r) => textWidth(r.name, 12, F))));
  const R = c.w - 8;
  const T = 24;
  const B = c.h - lh - (today !== undefined ? 16 : 2);
  const cw = (R - L) / cols.length;
  const rh = Math.max(4, (B - T) / rows.length);
  const r = Math.max(2, Math.min(rh * 0.34, cw * 0.32, 9));
  const cx = (i: number) => L + (i + 0.5) * cw;
  const col = (m: number) => cols.reduce((b, k, i) => (Math.abs(k.month - m) < Math.abs(cols[b].month - m) ? i : b), 0);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const every = labelStride(cols.length, R - L, 6 + Math.max(...cols.map((k) => textWidth(k.label, 11, F))));
  cols.forEach((k, i) => {
    if (i % every === 0)
      text(c, cx(i), T - 9, fit(k.label, cw * every, 11, F), back, { anchor: 'middle', size: 11, weight: 600 });
    svgEl('line', { x1: L + i * cw, x2: L + i * cw, y1: T, y2: B, stroke: c.theme.grid }, back);
  });
  const g = series(c);
  rows.forEach((v, j) => {
    const y = T + (j + 0.5) * rh;
    if (j % 2 === 0)
      svgEl('rect', { x: 0, y: T + j * rh, width: c.w, height: rh, fill: c.theme.grid, 'fill-opacity': 0.35 }, back);
    if (rh >= 10) text(c, L - 8, y + 4, fit(v.name, L - 12, 12, F), back, { anchor: 'end' });
    const doses = (v.doses ?? []).filter((d) => Number.isFinite(d.month)).sort((a, b) => a.month - b.month);
    if (doses.length > 1)
      svgEl(
        'line',
        {
          x1: cx(col(doses[0].month)),
          x2: cx(col(doses.at(-1)!.month)),
          y1: y,
          y2: y,
          stroke: muted,
          'stroke-opacity': 0.5,
          'stroke-width': 2,
        },
        back,
      );
    doses.forEach((d, n) => {
      const k = doseState(d, today);
      const x = cx(col(d.month));
      const e = svgEl('g', { 'data-series': WORDS[k] }, g);
      if (k === 0) check(e, x, y, r, OK);
      else {
        svgEl(
          'circle',
          {
            cx: x,
            cy: y,
            r: r - 1,
            fill: c.theme.surface,
            stroke: k === 1 ? ALERT : muted,
            'stroke-width': k === 1 ? 2.5 : 1.5,
            'stroke-dasharray': k === 2 ? '3 2' : undefined,
          },
          e,
        );
        if (k === 1 && r >= 5)
          text(c, x, y + r * 0.45, '!', e, { anchor: 'middle', size: r * 1.3, weight: 800, fill: ALERT });
      }
      appear(c, e, col(d.month) * 70, 300);
      tips(c, e, `${v.name}, dose ${n + 1}`, [{ name: cols[col(d.month)].label, value: WORDS[k] }]);
    });
  });
  if (today === undefined) return;
  // Today, between the columns around it.
  let i = cols.findIndex((k) => k.month > today);
  if (i < 0) i = cols.length;
  const a = i ? cols[i - 1].month : today;
  const b = i < cols.length ? cols[i].month : today;
  const x = i === 0 ? L : i === cols.length ? R : cx(i - 1) + ((today - a) / (b - a || 1)) * cw;
  svgEl(
    'line',
    { x1: x, x2: x, y1: T - 4, y2: B + 4, stroke: c.theme.strong, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' },
    g,
  );
  text(c, Math.max(L, Math.min(R, x)), B + 15, 'Today', g, {
    anchor: x > R - 20 ? 'end' : x < L + 20 ? 'start' : 'middle',
    size: 11,
    weight: 700,
    fill: c.theme.strong,
  });
}

export const vaccines: ChartDefinition<VaccinesSpec> = {
  draw,
  describe: (s) => {
    const all = (s.data ?? []).flatMap((v) => v.doses ?? []);
    const count = (k: number) => all.filter((d) => doseState(d, s.today) === k).length;
    return `${count(0)} doses given, ${count(1)} late, ${count(2)} to come`;
  },
  table: (s) => [
    ['Vaccine', 'Dose', 'Month', 'State'],
    ...(s.data ?? []).flatMap((v) =>
      (v.doses ?? []).map((d, i): Cell[] => [v.name, i + 1, d.month, WORDS[doseState(d, s.today)]]),
    ),
  ],
};
