import { inkOn, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { polar } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { CycleSpec } from '../../specs/diagram.ts';
import { series, appear, centred } from '../shared.ts';

function draw(c: Ctx, s: CycleSpec): void {
  const n = s.steps.length;
  if (!n) return;
  const cx = c.w / 2;
  const cy = c.h / 2;
  const R = Math.max(16, Math.min(cx, cy) - 4);
  const r0 = R * 0.56;
  const step = (Math.PI * 2) / n;
  const tip = Math.min(0.16, step * 0.22);
  const g = series(c);
  const p = (r: number, a: number) =>
    polar(cx, cy, r, a)
      .map((v) => v.toFixed(1))
      .join(' ');
  const mid = (R + r0) / 2;
  const big = step > Math.PI ? 1 : 0;
  s.steps.forEach((name, i) => {
    const a = i * step + 0.02;
    const b = a + step - 0.04;
    const color = c.color(name, undefined, i);
    const e = svgEl('g', { 'data-series': name }, g);
    svgEl(
      'path',
      {
        d: `M${p(r0, a)}A${r0} ${r0} 0 ${big} 1 ${p(r0, b - tip)}L${p(mid, b)}L${p(R, b - tip)}A${R} ${R} 0 ${big} 0 ${p(R, a)}L${p(mid, a + tip)}Z`,
        fill: color,
      },
      e,
    );
    const [x, y] = polar(cx, cy, mid, (a + b) / 2);
    centred(c, e, name, x, y, Math.max(8, Math.min(R - r0 + 24, step * mid) - 12), {
      size: 11,
      weight: 600,
      fill: inkOn(color),
    });
    appear(c, e, i * 160);
  });
  if (s.center) centred(c, g, s.center, cx, cy, r0 * 1.5, { size: 14, weight: 700, fill: c.theme.strong });
}

export const cycle: ChartDefinition<CycleSpec> = {
  draw,
  describe: (s) => s.steps.join(', '),
  table: (s) => [['Step'], ...s.steps.map((x) => [x])],
};
