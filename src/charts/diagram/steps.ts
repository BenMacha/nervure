import { inkOn, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { StepsSpec } from '../../specs/diagram.ts';
import { series, centred } from '../shared.ts';

function draw(c: Ctx, s: StepsSpec): void {
  const n = s.data.length;
  if (!n) return;
  const w = c.w / n;
  const h = Math.max(20, Math.min(72, c.h * 0.4));
  const details = s.data.some((d) => d.text);
  const y = details ? Math.max(2, (c.h - h - 60) / 2) : (c.h - h) / 2;
  const nose = Math.min(22, w * 0.18);
  const g = series(c);
  const done = s.done ?? n;
  s.data.forEach((d, i) => {
    const color = c.color(d.name, d.color, i);
    const x = i * w;
    const e = svgEl('g', { 'data-series': d.name, 'data-done': String(i < done) }, g);
    const right = x + w - (i === n - 1 ? nose : 4);
    svgEl(
      'path',
      {
        d: `M${x} ${y}H${right}L${right + nose} ${y + h / 2}L${right} ${y + h}H${x}${i ? `L${x + nose} ${y + h / 2}` : ''}Z`,
        fill: i < done ? color : c.theme.grid,
      },
      e,
    );
    centred(c, e, d.name, x + w / 2 + nose * 0.3, y + h / 2, Math.max(8, w - nose * 2.4), {
      size: 12,
      weight: 600,
      fill: i < done ? inkOn(color) : c.theme.label,
    });
    if (d.text) centred(c, e, d.text, x + w / 2, y + h + 30, Math.max(8, w - 14), { size: 11, fill: c.theme.muted });
    if (c.anim)
      c.animate(
        e,
        [
          { opacity: 0, transform: 'translateX(-16px)' },
          { opacity: 1, transform: 'none' },
        ],
        450,
        i * 140,
      );
  });
}

export const steps: ChartDefinition<StepsSpec> = {
  draw,
  describe: (s) => s.data.map((d) => d.name).join(', '),
  table: (s) => [['Step', 'Text'], ...s.data.map((d) => [d.name, d.text ?? ''])],
};
