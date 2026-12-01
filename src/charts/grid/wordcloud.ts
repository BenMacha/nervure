import { text, type Ctx } from '../../core/context.ts';
import { textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { WordCloudSpec } from '../../specs/grid.ts';
import { series, positive, grow, tips, row } from '../shared.ts';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Places words along a spiral, the heaviest first; a word without room is left out. */
export function cloud(words: { w: number; h: number }[], W: number, H: number): (Box | null)[] {
  const placed: Box[] = [];
  return words.map(({ w, h }) => {
    for (let t = 0; t < 900; t++) {
      const a = t * 0.35;
      const r = 1.6 * a;
      const box = {
        x: W / 2 + r * Math.cos(a) * (W / Math.max(W, H)) - w / 2,
        y: H / 2 + r * Math.sin(a) * (H / Math.max(W, H)) - h / 2,
        w,
        h,
      };
      if (box.x < 0 || box.y < 0 || box.x + w > W || box.y + h > H) continue;
      if (placed.every((p) => box.x + w < p.x || p.x + p.w < box.x || box.y + h < p.y || p.y + p.h < box.y)) {
        placed.push(box);
        return box;
      }
    }
    return null;
  });
}

function draw(c: Ctx, s: WordCloudSpec): void {
  const data = positive(c, s.data);
  if (!data.length) return;
  const hi = data[0].value;
  const lo = data[data.length - 1].value;
  const top = Math.max(12, Math.min(54, c.h / 5));
  const size = (v: number) => 10 + (top - 10) * (hi > lo ? Math.sqrt((v - lo) / (hi - lo)) : 1);
  const g = series(c);
  cloud(
    data.map((d) => ({ w: textWidth(d.name, size(d.value), c.theme.font) + 6, h: size(d.value) * 1.05 })),
    c.w,
    c.h,
  ).forEach((b, i) => {
    if (!b) return;
    const d = data[i];
    const e = text(c, b.x + b.w / 2, b.y + b.h * 0.8, d.name, g, {
      anchor: 'middle',
      size: size(d.value),
      weight: 700,
      fill: d.color,
    });
    e.setAttribute('data-series', d.name);
    grow(c, e, b.x + b.w / 2, b.y + b.h / 2, '', Math.min(900, i * 40));
    tips(c, e, d.name, [row(c, d.color, '', d.value)]);
  });
}

export const wordcloud: ChartDefinition<WordCloudSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
