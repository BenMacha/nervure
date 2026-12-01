import type { Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain, niceStep } from '../../core/scale.ts';
import type { PointFigureSpec } from '../../specs/finance.ts';
import { appear, row, series, tips } from '../shared.ts';
import { DOWN, UP } from './prices.ts';

/** A column of X (rising) or O (falling), from one box to another, both included. */
export interface PfColumn {
  label: string;
  up: boolean;
  from: number;
  to: number;
}

/**
 * Columns of a point and figure chart, in boxes (a box `k` stands for the price `k × box`).
 * A column goes on while prices move its way by a whole box, and turns after a move back of `reversal` boxes.
 */
export function pfColumns(data: { label: string; close: number }[], box: number, reversal = 3): PfColumn[] {
  const out: PfColumn[] = [];
  const first = data.find((d) => Number.isFinite(d.close));
  if (!first || !(box > 0)) return out;
  const start = Math.floor(first.close / box);
  let col: PfColumn | null = null;
  for (const d of data) {
    if (!Number.isFinite(d.close)) continue;
    const top = Math.floor(d.close / box);
    const bottom = Math.ceil(d.close / box);
    if (!col) {
      if (top > start) col = { label: d.label, up: true, from: start, to: top };
      else if (bottom < start) col = { label: d.label, up: false, from: start, to: bottom };
      if (col) out.push(col);
    } else if (col.up) {
      if (top > col.to) col.to = top;
      else if (bottom <= col.to - reversal)
        out.push((col = { label: d.label, up: false, from: col.to - 1, to: bottom }));
    } else if (bottom < col.to) col.to = bottom;
    else if (top >= col.to + reversal) out.push((col = { label: d.label, up: true, from: col.to + 1, to: top }));
    if (out.length >= 1000) break;
  }
  return out;
}

const boxOf = (s: PointFigureSpec): number => {
  const closes = s.data.map((d) => d.close).filter(Number.isFinite);
  return s.box && s.box > 0 ? s.box : niceStep(Math.max(...closes) - Math.min(...closes), 20) || 1;
};

function draw(c: Ctx, s: PointFigureSpec): void {
  if (!s.data.some((d) => Number.isFinite(d.close))) return;
  const box = boxOf(s);
  const cols = pfColumns(s.data, box, Math.max(1, Math.round(s.reversal ?? 3)));
  if (!cols.length) return;
  const levels = cols.flatMap((k) => [k.from, k.to]);
  const lo = Math.min(...levels);
  const hi = Math.max(...levels);
  const f = categoryFrame(
    c,
    cols.map((k) => k.label),
    niceDomain([(lo - 0.5) * box, (hi + 0.5) * box], { count: ticksFor(c) }),
  );
  const cell = Math.abs(f.y(box) - f.y(0));
  const size = Math.max(0.5, Math.min(f.band, cell) * 0.38);
  const g = series(c);
  cols.forEach((k, i) => {
    const color = k.up ? (s.up ?? UP) : (s.down ?? DOWN);
    const x = f.centre(i);
    const e = svgEl('g', { 'data-direction': k.up ? 'up' : 'down', 'data-series': k.label }, g);
    // a box the pointer can find, behind the marks
    const top = f.y((Math.max(k.from, k.to) + 0.5) * box);
    svgEl(
      'rect',
      {
        x: x - f.band / 2,
        y: top,
        width: Math.max(0, f.band),
        height: Math.max(0, f.y((Math.min(k.from, k.to) - 0.5) * box) - top),
        fill: 'transparent',
      },
      e,
    );
    let d = '';
    for (let b = Math.min(k.from, k.to); b <= Math.max(k.from, k.to); b++) {
      const y = f.y(b * box);
      d += k.up
        ? `M${x - size} ${y - size}L${x + size} ${y + size}M${x + size} ${y - size}L${x - size} ${y + size}`
        : `M${x - size} ${y}a${size} ${size} 0 1 0 ${size * 2} 0a${size} ${size} 0 1 0 ${-size * 2} 0`;
    }
    svgEl(
      'path',
      { d, fill: 'none', stroke: color, 'stroke-width': Math.max(1, Math.min(2, size / 3)), 'stroke-linecap': 'round' },
      e,
    );
    appear(c, e, Math.min(900, i * 30), 300);
    tips(c, e, k.label, [
      row(c, color, k.up ? 'X up to' : 'O down to', k.to * box),
      { name: 'Boxes', value: String(Math.abs(k.to - k.from) + 1) },
    ]);
  });
}

export const pointfigure: ChartDefinition<PointFigureSpec> = {
  draw,
  describe: (s) => {
    const n = s.data.some((d) => Number.isFinite(d.close)) ? pfColumns(s.data, boxOf(s), s.reversal ?? 3).length : 0;
    return `Point and figure, ${s.data.length} prices, ${n} columns`;
  },
  table: (s) => [['Label', 'Close'], ...s.data.map((d) => [d.label, d.close])],
};
