import { clickable, hover, isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { series } from '../shared.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TimelineSpec } from '../../types.ts';

const DAY = 86400000;
/** First days of the months, quarters or years between two dates, about `count` of them. */
export function dateTicks(from: number, to: number, count: number): number[] {
  const months = Math.max(1, (to - from) / (30.44 * DAY));
  const step = [1, 2, 3, 6, 12, 24, 60, 120].find((m) => months / m <= count) ?? 240;
  const start = new Date(from);
  const d = new Date(start.getFullYear(), Math.floor(start.getMonth() / step) * step, 1);
  const out: number[] = [];
  while (d.getTime() <= to) {
    if (d.getTime() >= from) out.push(d.getTime());
    d.setMonth(d.getMonth() + step);
  }
  return out;
}

function draw(c: Ctx, s: TimelineSpec): void {
  const n = s.rows.length;
  if (!n) return;
  const F = c.theme.font;
  const date =
    s.formatDate ?? ((t: number) => new Date(t).toLocaleDateString(c.locale, { month: 'short', year: 'numeric' }));
  const times = [
    ...(s.bars ?? []).flatMap((b) => [b.start, b.end]),
    ...(s.marks ?? []).map((m) => m.at),
    ...(isNum(s.now) ? [s.now] : []),
  ].filter(Number.isFinite);
  let lo = Math.min(...times);
  let hi = Math.max(...times);
  if (!times.length) {
    lo = 0;
    hi = DAY;
  }
  const pad = Math.max(DAY, (hi - lo) * 0.03);
  lo -= pad;
  hi += pad;
  const L = 10 + Math.min(s.labelWidth ?? 220, c.w * 0.38, Math.max(0, ...s.rows.map((r) => textWidth(r, 11, F))));
  const R = c.w - 10;
  const T = isNum(s.now) ? 16 : 4;
  const B = c.h - 24;
  const H = (B - T) / n;
  const x = (t: number) => L + ((t - lo) / (hi - lo)) * (R - L);
  const row = (name: string) => T + s.rows.indexOf(name) * H;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  dateTicks(lo, hi, Math.max(1, Math.floor((R - L) / 80))).forEach((t) => {
    svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back);
    text(c, x(t), B + 17, date(t), back, { anchor: 'middle', size: 11 });
  });
  s.rows.forEach((r, i) => {
    svgEl(
      'line',
      { x1: L, x2: R, y1: T + (i + 1) * H, y2: T + (i + 1) * H, stroke: c.theme.grid, 'stroke-opacity': 0.6 },
      back,
    );
    const t = text(c, L - 8, T + (i + 0.5) * H + 4, fit(r, L - 10, 11, F), back, { anchor: 'end', size: 11 });
    if (t.textContent !== r) svgEl('title', {}, t, r);
  });
  const g = series(c);
  (s.bars ?? []).forEach((b, i) => {
    if (!s.rows.includes(b.row)) return;
    const color = c.color(b.label ?? b.row, b.color, i);
    const w = Math.max(3, x(b.end) - x(b.start));
    const e = svgEl(
      'rect',
      { x: x(b.start), y: row(b.row) + H * 0.25, width: w, height: H * 0.5, rx: Math.min(4, w / 2), fill: color },
      g,
    );
    if (c.anim) {
      e.style.transformOrigin = `${x(b.start)}px 0`;
      c.animate(e, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 500, Math.min(600, i * 50));
    }
    hover(c, e, (px, py) =>
      c.tip(
        px,
        py,
        b.label ?? b.row,
        (b.detail ? b.detail.split('\n') : [`${date(b.start)} – ${date(b.end)}`]).map((name) => ({ name })),
      ),
    );
  });
  (s.marks ?? []).forEach((m, i) => {
    if (!s.rows.includes(m.row)) return;
    const color = c.color(m.label ?? m.row, m.color, i);
    const cx = x(m.at);
    const cy = row(m.row) + H / 2;
    const e = svgEl(
      'path',
      {
        d: `M${cx} ${cy - 8}L${cx + 8} ${cy}L${cx} ${cy + 8}L${cx - 8} ${cy}Z`,
        fill: color,
        stroke: c.theme.halo,
        'stroke-width': 1.5,
      },
      g,
    );
    if (c.anim) {
      e.style.transformOrigin = `${cx}px ${cy}px`;
      c.animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 400, 200 + i * 60);
    }
    hover(c, e, (px, py) => c.tip(px, py, m.label ?? date(m.at), []));
    if (s.onItemClick && m.id !== undefined) clickable(e, m.label ?? date(m.at), () => s.onItemClick!(m.id!));
  });
  if (isNum(s.now)) {
    svgEl(
      'line',
      {
        x1: x(s.now),
        x2: x(s.now),
        y1: T,
        y2: B,
        stroke: c.theme.muted,
        'stroke-width': 1.5,
        'stroke-dasharray': '4 4',
        'pointer-events': 'none',
      },
      c.svg,
    );
    if (s.nowLabel)
      text(c, Math.max(L + 20, Math.min(R - 20, x(s.now))), 10, s.nowLabel, c.svg, {
        anchor: 'middle',
        size: 10,
        fill: c.theme.muted,
      });
  }
}

export const timeline: ChartDefinition<TimelineSpec> = {
  draw,
  describe: (s) => s.rows.join(', '),
  table: (s) => [
    ['Row', 'Label', 'Start', 'End'],
    ...(s.bars ?? []).map((b) => [
      b.row,
      b.label ?? '',
      new Date(b.start).toISOString(),
      new Date(b.end).toISOString(),
    ]),
    ...(s.marks ?? []).map((m) => [m.row, m.label ?? '', new Date(m.at).toISOString(), '']),
  ],
};
