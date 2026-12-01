import { legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { polar } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ParliamentSpec } from '../../specs/domain.ts';
import { counted, series, tips, row, percent } from '../shared.ts';

/** Seats on half rings, sorted from left to right. */
export function hemicycle(count: number): { angle: number; ring: number; rings: number }[] {
  const rings = Math.max(1, Math.min(14, Math.round(Math.sqrt(count / 5.2))));
  const radius = (k: number) => 0.42 + (0.58 * (k + 0.5)) / rings;
  const sum = Array.from({ length: rings }, (_, k) => radius(k)).reduce((a, b) => a + b, 0);
  const sizes = Array.from({ length: rings }, (_, k) => Math.floor((count * radius(k)) / sum));
  for (
    let left = count - sizes.reduce((a, b) => a + b, 0), k = rings - 1;
    left > 0;
    left--, k = (k + rings - 1) % rings
  )
    sizes[k]++;
  return sizes
    .flatMap((n, ring) =>
      Array.from({ length: n }, (_, i) => ({
        angle: n === 1 ? 0 : -Math.PI / 2 + (i / (n - 1)) * Math.PI,
        ring,
        rings,
      })),
    )
    .sort((a, b) => a.angle - b.angle || a.ring - b.ring);
}

function draw(c: Ctx, s: ParliamentSpec): void {
  const all = s.data.map((d, i) => ({
    ...d,
    seats: Math.max(0, Math.round(d.seats)),
    color: c.color(d.name, d.color, i),
  }));
  const list = all.filter((d) => !c.hidden.has(d.name));
  const total = list.reduce((t, d) => t + d.seats, 0);
  const bottom = legend(
    c,
    all.map((d) => ({ name: d.name, color: d.color, value: String(d.seats) })),
    true,
  );
  if (!total || total > 2000) return;
  const H = Math.max(20, c.h - bottom - 8);
  const R = Math.max(10, Math.min(c.w / 2 - 8, H - 16));
  const cx = c.w / 2;
  const cy = (H + R) / 2;
  const g = series(c);
  const seats = hemicycle(total);
  const size = Math.max(1, ((R * 0.58) / seats[0].rings) * 0.42);
  let k = 0;
  list.forEach((d) => {
    for (let i = 0; i < d.seats; i++, k++) {
      const seat = seats[k];
      const [x, y] = polar(cx, cy, R * (0.42 + (0.58 * (seat.ring + 0.5)) / seat.rings), seat.angle);
      const e = svgEl('circle', { cx: x, cy: y, r: size, fill: d.color, 'data-series': d.name }, g);
      if (c.anim && total < 800) c.animate(e, [{ opacity: 0 }, { opacity: 1 }], 250, (k / total) * 900);
      tips(c, e, d.name, [row(c, d.color, '', d.seats), { name: percent(c, d.seats, total) }]);
    }
  });
  const figure = text(c, cx, cy - 4, '', g, {
    anchor: 'middle',
    size: Math.max(12, R * 0.2),
    weight: 700,
    fill: c.theme.strong,
  });
  counted(c, figure, total);
}

export const parliament: ChartDefinition<ParliamentSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.seats}`).join(', '),
  table: (s) => [['Name', 'Seats'], ...s.data.map((d) => [d.name, d.seats])],
};
