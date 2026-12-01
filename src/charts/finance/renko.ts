import type { Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain, niceStep } from '../../core/scale.ts';
import type { RenkoSpec } from '../../specs/finance.ts';
import { row, series, tips, appear } from '../shared.ts';
import { DOWN, UP } from './prices.ts';

interface Brick {
  label: string;
  from: number;
  to: number;
}
/** Bricks of `size`; a small move draws nothing. */
export function bricks(data: { label: string; close: number }[], size: number): Brick[] {
  const out: Brick[] = [];
  let level = Math.round((data[0]?.close ?? 0) / size) * size;
  for (const d of data) {
    while (Math.abs(d.close - level) >= size && out.length < 2000) {
      const to = level + Math.sign(d.close - level) * size;
      out.push({ label: d.label, from: level, to });
      level = to;
    }
  }
  return out;
}

function draw(c: Ctx, s: RenkoSpec): void {
  const closes = s.data.map((d) => d.close);
  if (!closes.length) return;
  const size = s.size && s.size > 0 ? s.size : niceStep(Math.max(...closes) - Math.min(...closes), 14);
  const list = bricks(s.data, size);
  const f = categoryFrame(
    c,
    list.map((b) => b.label),
    niceDomain(
      list.flatMap((b) => [b.from, b.to]),
      { count: ticksFor(c) },
    ),
  );
  const g = series(c);
  list.forEach((b, i) => {
    const up = b.to > b.from;
    const color = up ? (s.up ?? UP) : (s.down ?? DOWN);
    const e = svgEl(
      'rect',
      {
        x: f.centre(i) - f.band / 2 + 0.5,
        y: f.y(Math.max(b.from, b.to)),
        width: Math.max(1, f.band - 1),
        height: Math.max(1, Math.abs(f.y(b.from) - f.y(b.to))),
        fill: color,
        'data-direction': up ? 'up' : 'down',
      },
      g,
    );
    appear(c, e, Math.min(800, i * 25));
    tips(c, e, b.label, [row(c, color, '', b.to)]);
  });
}

export const renko: ChartDefinition<RenkoSpec> = {
  draw,
  describe: (s) => `${s.data.length} prices`,
  table: (s) => [['Label', 'Close'], ...s.data.map((d) => [d.label, d.close])],
};
