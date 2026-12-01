import type { Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { KagiSpec } from '../../specs/finance.ts';
import { row, series, tips, trace } from '../shared.ts';
import { DOWN, UP } from './prices.ts';

/** A vertical stroke of the line, from one turn to the next. */
export interface KagiStroke {
  label: string;
  from: number;
  to: number;
}

/**
 * Strokes of a Kagi chart: the line goes on in its direction while prices do,
 * and turns when they come back by `reversal` (a price, or a share when `percent`).
 */
export function kagiStrokes(data: { label: string; close: number }[], reversal: number, percent = false): KagiStroke[] {
  const out: KagiStroke[] = [];
  if (!data.length) return out;
  let start = data[0].close;
  let end = start;
  let label = data[0].label;
  let dir = 0;
  const enough = (move: number, from: number) => move >= (percent ? Math.abs(from) * reversal : reversal);
  for (const d of data.slice(1)) {
    const p = d.close;
    if (dir === 0) {
      if (enough(Math.abs(p - start), start)) {
        dir = Math.sign(p - start);
        end = p;
        label = d.label;
      }
    } else if ((p - end) * dir > 0) {
      end = p;
    } else if (enough(Math.abs(p - end), end)) {
      out.push({ label, from: start, to: end });
      start = end;
      end = p;
      dir = -dir;
      label = d.label;
    }
    if (out.length >= 2000) break;
  }
  if (end !== start) out.push({ label, from: start, to: end });
  return out;
}

/** Thick (yang) from the moment a rise passes the last shoulder, thin (yin) once a fall passes the last waist. */
function pieces(strokes: KagiStroke[]): { i: number; from: number; to: number; thick: boolean }[] {
  const out: { i: number; from: number; to: number; thick: boolean }[] = [];
  let thick = (strokes[0]?.to ?? 0) > (strokes[0]?.from ?? 0);
  // before the first turn, the start of the line is the level to pass
  let shoulder = thick ? -Infinity : (strokes[0]?.from ?? 0);
  let waist = thick ? (strokes[0]?.from ?? 0) : Infinity;
  strokes.forEach((s, i) => {
    const up = s.to > s.from;
    const level = up ? shoulder : waist;
    const crosses = up ? !thick && s.to > level && s.from < level : thick && s.to < level && s.from > level;
    if (crosses) {
      out.push({ i, from: s.from, to: level, thick });
      thick = up;
      out.push({ i, from: level, to: s.to, thick });
    } else out.push({ i, from: s.from, to: s.to, thick });
    if (up) shoulder = s.to;
    else waist = s.to;
  });
  return out;
}

function draw(c: Ctx, s: KagiSpec): void {
  const closes = s.data.map((d) => d.close);
  if (closes.length < 2) return;
  const spread = Math.max(...closes) - Math.min(...closes);
  const reversal = s.reversal && s.reversal > 0 ? s.reversal : s.percent ? 0.04 : spread / 12 || 1;
  const strokes = kagiStrokes(s.data, reversal, s.percent);
  if (!strokes.length) return;
  const f = categoryFrame(
    c,
    strokes.map((x) => x.label),
    niceDomain(
      strokes.flatMap((x) => [x.from, x.to]),
      { count: ticksFor(c) },
    ),
  );
  const g = series(c);
  const up = s.up ?? UP;
  const down = s.down ?? DOWN;
  // the shoulders and waists join the strokes
  const joins = strokes
    .slice(1)
    .map((x, i) => `M${f.centre(i)} ${f.y(x.from)}H${f.centre(i + 1)}`)
    .join('');
  if (joins) svgEl('path', { d: joins, stroke: c.theme.muted, 'stroke-width': 1.5, fill: 'none' }, g);
  pieces(strokes).forEach((p, k) => {
    const e = svgEl(
      'path',
      {
        d: `M${f.centre(p.i)} ${f.y(p.from)}V${f.y(p.to)}`,
        stroke: p.thick ? up : down,
        'stroke-width': p.thick ? 4 : 1.5,
        'stroke-linecap': 'round',
        fill: 'none',
        'data-direction': p.thick ? 'yang' : 'yin',
      },
      g,
    );
    trace(c, e, Math.min(900, k * 40), 300);
    const x = strokes[p.i];
    tips(c, e, x.label, [row(c, p.thick ? up : down, '', x.to)]);
  });
}

export const kagi: ChartDefinition<KagiSpec> = {
  draw,
  describe: (s) => `${s.data.length} prices`,
  table: (s) => [['Label', 'Close'], ...s.data.map((d) => [d.label, d.close])],
};
