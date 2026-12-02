import { isNum, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { MenstrualSpec } from '../../specs/health.ts';
import { appear, series, tips } from '../shared.ts';
import { ALERT, clamp, OK } from './kit.ts';

type Phase = 'period' | 'fertile' | 'ovulation' | 'other';
const WORDS: Record<Phase | 'day', string> = {
  period: 'Period',
  fertile: 'Fertile window',
  ovulation: 'Ovulation',
  other: 'Other days',
  day: 'Day',
};
const COLORS: Record<Exclude<Phase, 'other'>, string> = { period: ALERT, fertile: OK, ovulation: '#1d6b62' };
/** Days of the cycle and the phase of each one. */
export function cycle(s: MenstrualSpec): { length: number; ovulation: number; phases: Phase[] } {
  const length = Math.round(clamp(isNum(s.length) ? s.length : 28, 10, 60));
  const period = Math.round(clamp(isNum(s.period) ? s.period : 5, 1, length));
  const ovulation = Math.round(clamp(isNum(s.ovulation) ? s.ovulation : length - 14, 1, length));
  const phases = Array.from({ length }, (_, i): Phase => {
    const d = i + 1;
    return d <= period
      ? 'period'
      : d === ovulation
        ? 'ovulation'
        : d >= ovulation - 5 && d <= ovulation + 1
          ? 'fertile'
          : 'other';
  });
  return { length, ovulation, phases };
}

function draw(c: Ctx, s: MenstrualSpec): void {
  const { length, ovulation, phases } = cycle(s);
  const F = c.theme.font;
  const word = (k: Phase | 'day') => s.labels?.[k] ?? WORDS[k];
  const color = (k: Phase) => (k === 'other' ? c.theme.grid : COLORS[k]);
  const lh = legend(
    c,
    (['period', 'fertile', 'ovulation'] as const).map((k) => ({ name: word(k), color: COLORS[k] })),
  );
  const cx = c.w / 2;
  const cy = (c.h - lh) / 2;
  const R = Math.max(14, Math.min(cx, cy) - 18);
  const r0 = R * 0.72;
  const slot = (Math.PI * 2) / length;
  const day = isNum(s.day) ? Math.round(clamp(s.day, 1, length)) : null;
  const g = series(c);
  const dense = R * slot < 15;
  phases.forEach((k, i) => {
    const on = day === i + 1;
    const e = svgEl(
      'path',
      {
        d: ringPath(cx, cy, r0, on ? R + 5 : R, i * slot + 0.012, (i + 1) * slot - 0.012),
        fill: color(k),
        'data-series': k,
      },
      g,
    );
    if (k === 'other') e.setAttribute('fill-opacity', '0.9');
    appear(c, e, i * 25, 250);
    tips(c, e, `${word('day')} ${i + 1}`, [{ color: color(k), name: word(k) }]);
    if (!dense || i === 0 || (i + 1) % 7 === 0 || on) {
      const [x, y] = polar(cx, cy, R + (on ? 16 : 10), (i + 0.5) * slot);
      text(c, x, y + 4, String(i + 1), g, {
        anchor: 'middle',
        size: on ? 12 : 9,
        weight: on ? 700 : 400,
        fill: on ? c.theme.strong : c.theme.muted,
      });
    }
  });
  // In the middle: the day, its phase and what comes next.
  if (day === null || r0 < 24) return;
  const k = phases[day - 1];
  const size = Math.max(12, Math.min(28, r0 * 0.36));
  const t = svgEl('g', {}, g);
  text(c, cx, cy - size * 0.15, `${word('day')} ${day}`, t, {
    anchor: 'middle',
    size,
    weight: 700,
    fill: c.theme.strong,
  });
  text(c, cx, cy + size * 0.15 + 12, fit(word(k), r0 * 1.7, 12, F), t, {
    anchor: 'middle',
    size: 12,
    weight: 600,
    fill: k === 'other' ? c.theme.label : COLORS[k],
  });
  const next =
    day < ovulation ? `${word('ovulation')} in ${ovulation - day} d` : `${word('period')} in ${length - day + 1} d`;
  if (r0 > 50)
    text(c, cx, cy + size * 0.15 + 28, fit(next, r0 * 1.6, 11, F), t, {
      anchor: 'middle',
      size: 11,
      fill: c.theme.muted,
    });
  appear(c, t, 600);
}

export const menstrual: ChartDefinition<MenstrualSpec> = {
  draw,
  describe: (s) => {
    const { length, ovulation } = cycle(s);
    return `Cycle of ${length} days, ovulation on day ${ovulation}${isNum(s.day) ? `, today day ${Math.round(s.day)}` : ''}`;
  },
  table: (s) => [['Day', 'Phase'], ...cycle(s).phases.map((k, i): Cell[] => [i + 1, k])],
};
