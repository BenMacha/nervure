import { type Ctx } from '../../core/context.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { FaceOffSpec } from '../../specs/sport.ts';
import { series } from '../shared.ts';
import { faceRows, versus } from './kit.ts';

const num = (v: number) => (Number.isFinite(v) ? v : 0);

function draw(c: Ctx, s: FaceOffSpec): void {
  const sides = [s.home, s.away];
  const colors = sides.map((t, i) => c.color(t.name, t.color, i));
  const g = series(c);
  versus(c, g, sides, colors, 16);
  const rows = s.stats.map((d) => {
    const [a, b] = [num(d.home), num(d.away)];
    const best = a === b ? -1 : a > b !== !!d.lowerIsBetter ? 0 : 1;
    const u = d.unit ?? '';
    return {
      name: d.name,
      values: [a, b] as [number, number],
      shown: [`${c.fmt(a)}${u}`, `${c.fmt(b)}${u}`] as [string, string],
      best,
    };
  });
  faceRows(c, g, rows, { names: sides.map((t) => t.name), colors }, 28, c.h - 2);
}

export const faceoff: ChartDefinition<FaceOffSpec> = {
  draw,
  describe: (s) =>
    `${s.home.name} against ${s.away.name}: ${s.stats.map((d) => `${d.name} ${d.home} to ${d.away}`).join(', ')}`,
  table: (s) => [['Figure', s.home.name, s.away.name], ...s.stats.map((d): Cell[] => [d.name, d.home, d.away])],
};
