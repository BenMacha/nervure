import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { labelStride, linear, niceStep } from '../../core/scale.ts';
import type { SplitsSpec } from '../../specs/sport.ts';
import { grow, series, tips } from '../shared.ts';
import { clock, sum } from './kit.ts';

const FAST = '#1f8a5b';
const SLOW = '#c8384f';
const ok = (s: SplitsSpec) => s.splits.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
/** The two halves of a run, in seconds: a second half faster than the first is a negative split. */
export function halves(splits: number[]): [number, number] {
  const n = splits.length;
  const a = sum(splits.slice(0, Math.floor(n / 2))) + (n % 2 ? splits[Math.floor(n / 2)] / 2 : 0);
  return [a, sum(splits) - a];
}

function draw(c: Ctx, s: SplitsSpec): void {
  const list = ok(s);
  const n = list.length;
  if (!n) return;
  const F = c.theme.font;
  const seg = s.segment && s.segment > 0 ? s.segment : 1;
  const unit = s.unit ?? 'km';
  const run = list.filter((v) => v > 0);
  const average = sum(run) / Math.max(1, run.length) / seg;
  const target = s.target && s.target > 0 ? s.target : average;
  const gaps = list.map((v) => (v ? target - v / seg : 0));
  const most = Math.max(1, ...gaps.map(Math.abs));
  const step = niceStep(most, 3);
  const top = Math.ceil((most * 1.05) / step) * step;
  const ticks = Array.from({ length: Math.round((2 * top) / step) + 1 }, (_, i) => i * step - top);
  const L = 12 + Math.max(...ticks.map((t) => textWidth(t ? `${t > 0 ? '+' : ''}${clock(t)}` : clock(target), 10, F)));
  const R = c.w - 8;
  const T = c.h > 120 ? 26 : 6;
  const B = c.h - 20;
  if (B - T < 10) return;
  const y = linear({ min: -top, max: top, ticks }, B, T);
  const band = (R - L) / n;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  ticks.forEach((t) => {
    svgEl(
      'line',
      {
        x1: L,
        x2: R,
        y1: y(t),
        y2: y(t),
        stroke: t ? c.theme.grid : c.theme.muted,
        'stroke-dasharray': t ? undefined : '5 3',
      },
      back,
    );
    text(c, L - 5, y(t) + 4, t ? `${t > 0 ? '−' : '+'}${clock(Math.abs(t))}` : clock(target), back, {
      anchor: 'end',
      size: 10,
      weight: t ? 400 : 700,
    });
  });
  if (B - T > 80)
    [
      ['faster', T + 12, FAST],
      ['slower', B - 5, SLOW],
    ].forEach(([word, at, fill]) =>
      text(c, R - 2, Number(at), String(word), back, { anchor: 'end', size: 10, weight: 600, fill: String(fill) }),
    );
  if (T > 20) {
    const [a, b] = halves(list);
    const total = sum(list);
    const line = `${clock(total)} · ${clock(average)} /${unit} · halves ${clock(a)} / ${clock(b)} (${b <= a ? '−' : '+'}${clock(Math.abs(b - a))})`;
    text(c, L, 14, fit(line, R - L, 12, F), back, { size: 12, weight: 700, fill: c.theme.strong });
  }
  const every = labelStride(n, R - L, textWidth(`${n * seg}`, 10, F) + 10);
  const g = series(c);
  let elapsed = 0;
  list.forEach((v, i) => {
    elapsed += v;
    const x = L + i * band;
    const distance = Math.round((i + 1) * seg * 100) / 100;
    if ((i + 1) % every === 0) text(c, x + band / 2, B + 14, String(distance), back, { anchor: 'middle', size: 10 });
    if (!v) return;
    const gap = gaps[i];
    const y0 = y(0);
    const y1 = y(gap);
    const w = Math.max(1, band * 0.72);
    const bar = svgEl(
      'rect',
      {
        x: x + (band - w) / 2,
        y: Math.min(y0, y1),
        width: w,
        height: Math.max(1, Math.abs(y1 - y0)),
        rx: Math.min(3, w / 3),
        fill: gap >= 0 ? FAST : SLOW,
      },
      g,
    );
    grow(c, bar, 0, y0, 'Y', i * 30, 500);
    if (w > textWidth('0:00', 9, F) + 2)
      text(c, x + band / 2, gap >= 0 ? y1 - 4 : y1 + 11, clock(v / seg), g, {
        anchor: 'middle',
        size: 9,
        fill: c.theme.muted,
      });
    tips(c, bar, `${unit} ${distance}`, [
      {
        color: gap >= 0 ? FAST : SLOW,
        name: `pace, ${gap >= 0 ? 'faster' : 'slower'} by ${clock(Math.abs(gap))}`,
        value: `${clock(v / seg)} /${unit}`,
      },
      { name: 'time', value: clock(elapsed) },
    ]);
  });
}

export const splits: ChartDefinition<SplitsSpec> = {
  draw,
  describe: (s) => {
    const list = ok(s);
    const [a, b] = halves(list);
    return `${list.length} splits, ${clock(sum(list))} in all; first half ${clock(a)}, second half ${clock(b)}`;
  },
  table: (s) => {
    let t = 0;
    return [
      [s.unit ?? 'km', 'Split', 'Time'],
      ...ok(s).map((v, i): Cell[] => [Math.round((i + 1) * (s.segment ?? 1) * 100) / 100, v, (t += v)]),
    ];
  },
};
