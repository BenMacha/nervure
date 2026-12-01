import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { HypnogramSpec, SleepStage } from '../../specs/domain.ts';
import { appear, series, tips, trace } from '../shared.ts';

export const STAGES: SleepStage[] = ['awake', 'rem', 'light', 'deep'];
const COLORS: Record<SleepStage, string> = { awake: '#f0a03c', rem: '#3fb6d8', light: '#6a8fe8', deep: '#4f4fc4' };
const NAMES: Record<SleepStage, string> = { awake: 'Awake', rem: 'REM', light: 'Light', deep: 'Deep' };
/** 95 minutes → "1 h 35". */
export const duration = (m: number): string => {
  const r = Math.round(m);
  return r >= 60 ? `${Math.floor(r / 60)} h ${String(r % 60).padStart(2, '0')}` : `${r} min`;
};
const startOf = (s: HypnogramSpec) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.start ?? '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const clock = (m: number) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;

function draw(c: Ctx, s: HypnogramSpec): void {
  const list = s.data.filter((d) => STAGES.includes(d.stage) && isNum(d.minutes) && d.minutes > 0);
  const total = list.reduce((t, d) => t + d.minutes, 0);
  if (!total) return;
  const name = (k: SleepStage) => s.labels?.[k] ?? NAMES[k];
  const sums = STAGES.map((k) => list.filter((d) => d.stage === k).reduce((t, d) => t + d.minutes, 0));
  const side = c.w > 420;
  const L = Math.min(64, c.w * 0.18);
  const R = c.w - (side ? 88 : 6);
  const T = 6;
  const B = c.h - 22;
  const lane = (B - T) / 4;
  const x = (m: number) => L + (m / total) * (R - L);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  STAGES.forEach((k, i) => {
    svgEl(
      'rect',
      { x: L, y: T + i * lane, width: R - L, height: lane, fill: COLORS[k], 'fill-opacity': i % 2 ? 0.05 : 0.1 },
      back,
    );
    const two = !side && lane >= 26;
    const y = T + (i + 0.5) * lane + 4;
    svgEl(
      'rect',
      { x: L, y: T + i * lane + 2, width: 3, height: Math.max(0, lane - 4), rx: 1.5, fill: COLORS[k] },
      back,
    );
    text(c, L - 8, two ? y - 6 : y, name(k), back, { anchor: 'end', size: 11, weight: 600 });
    if (two) text(c, L - 8, y + 8, duration(sums[i]), back, { anchor: 'end', size: 10, fill: c.theme.strong });
    if (side) {
      const t = text(c, R + 10, T + (i + 0.5) * lane + 4, duration(sums[i]), back, {
        size: 12,
        weight: 700,
        fill: c.theme.strong,
      });
      appear(c, t, 900);
    }
  });
  // Hours under the drawing, on the clock when the start is known.
  const start = startOf(s);
  const every = [30, 60, 120, 180].find((h) => (R - L) / (total / h) > 44) ?? 240;
  const first = start === null ? every : every - (start % every);
  for (let m = first; m < total; m += every) {
    svgEl('line', { x1: x(m), x2: x(m), y1: T, y2: B, stroke: c.theme.grid }, back);
    text(c, x(m), B + 16, start === null ? duration(m) : clock(start + m), back, { anchor: 'middle', size: 11 });
  }
  const middle = (k: SleepStage) => T + (STAGES.indexOf(k) + 0.5) * lane;
  let at = 0;
  let line = '';
  const path = svgEl('path', { fill: 'none', stroke: c.theme.muted, 'stroke-width': 1.2 }, g);
  list.forEach((d, i) => {
    const y = middle(d.stage);
    line += `${i ? 'L' : 'M'}${x(at)} ${y}H${x(at + d.minutes)}`;
    const block = svgEl(
      'rect',
      {
        x: x(at),
        y: y - lane * 0.2,
        width: Math.max(0.5, x(at + d.minutes) - x(at)),
        height: lane * 0.4,
        rx: Math.min(3, lane * 0.1),
        fill: COLORS[d.stage],
        'data-series': d.stage,
      },
      g,
    );
    appear(c, block, 200 + (at / total) * 900, 300);
    tips(c, block, name(d.stage), [
      { color: COLORS[d.stage], name: start === null ? duration(at) : clock(start + at), value: duration(d.minutes) },
    ]);
    at += d.minutes;
  });
  path.setAttribute('d', line);
  path.setAttribute('pointer-events', 'none');
  trace(c, path, 0, 1300);
}

export const hypnogram: ChartDefinition<HypnogramSpec> = {
  draw,
  describe: (s) =>
    STAGES.map(
      (k) =>
        `${NAMES[k]} ${duration(s.data.filter((d) => d.stage === k).reduce((t, d) => t + (isNum(d.minutes) ? d.minutes : 0), 0))}`,
    ).join(', '),
  table: (s) => [['Stage', 'Minutes'], ...s.data.map((d): Cell[] => [d.stage, d.minutes])],
};
