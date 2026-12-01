import { type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { BeeswarmSpec } from '../../specs/distribution.ts';
import { grow, row, rowFrame, series, ticksAcross, tips } from '../shared.ts';
import { clean, sampleTable, sampleText } from './samples.ts';

/** Vertical offset of each point so that none covers another. */
export function swarm(xs: number[], r: number): number[] {
  const placed: { x: number; y: number }[] = [];
  const out = xs.map(() => 0);
  xs.map((x, i) => ({ x, i }))
    .sort((a, b) => a.x - b.x)
    .forEach(({ x, i }) => {
      const near = placed.filter((p) => Math.abs(p.x - x) < 2 * r);
      const tries = [
        0,
        ...near.flatMap((p) => {
          const d = Math.sqrt(Math.max(0, 4 * r * r - (p.x - x) ** 2)) + 0.01;
          return [p.y + d, p.y - d];
        }),
      ].sort((a, b) => Math.abs(a) - Math.abs(b));
      const y = tries.find((t) => near.every((p) => Math.hypot(p.x - x, p.y - t) >= 2 * r - 0.01)) ?? 0;
      placed.push({ x, y });
      out[i] = y;
    });
  return out;
}

function draw(c: Ctx, s: BeeswarmSpec): void {
  const data = clean(c, s.data);
  const domain = niceDomain(
    data.flatMap((d) => d.values),
    { count: ticksAcross(c) },
  );
  const f = rowFrame(
    c,
    data.map((d) => d.name),
    domain,
  );
  const g = series(c);
  const most = Math.max(1, ...data.map((d) => d.values.length));
  const wanted = Math.max(1.5, Math.min(5, Math.sqrt(((f.R - f.L) * f.step) / most) / 3));
  // Smaller points when a crowd would not fit in its row.
  const fits = (size: number) =>
    data.every((d) => swarm(d.values.map(f.x), size).every((y) => Math.abs(y) + size <= f.step / 2));
  let r = wanted;
  while (r > 1 && !fits(r)) r *= 0.85;
  data.forEach((d, k) => {
    const offsets = swarm(d.values.map(f.x), r);
    d.values.forEach((v, i) => {
      const cx = f.x(v);
      const cy = f.middle(k) + Math.max(-f.step / 2 + r, Math.min(f.step / 2 - r, offsets[i]));
      const e = svgEl('circle', { cx, cy, r, fill: d.color, 'fill-opacity': 0.8, 'data-series': d.name }, g);
      grow(c, e, cx, f.middle(k), '', Math.min(700, i * 6), 350);
      tips(c, e, d.name, [row(c, d.color, '', v)]);
    });
  });
}

export const beeswarm: ChartDefinition<BeeswarmSpec> = { draw, describe: sampleText, table: sampleTable };
