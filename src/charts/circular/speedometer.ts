import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { SpeedometerSpec } from '../../specs/circular.ts';
import { series, counted } from '../shared.ts';

function draw(c: Ctx, s: SpeedometerSpec): void {
  const min = s.min ?? 0;
  const max = Math.max(min + 1e-9, s.max ?? 100);
  const zones = s.zones?.length
    ? s.zones
    : [
        { to: min + (max - min) * 0.5, color: '#2a9d8f' },
        { to: min + (max - min) * 0.8, color: '#e9b44c' },
        { to: max, color: '#d1495b' },
      ];
  const half = Math.PI * 0.72;
  const a = (v: number) => -half + ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * 2 * half;
  const r = Math.max(20, Math.min(c.w / 2 - 6, (c.h - 12) / 1.66));
  const cx = c.w / 2;
  const cy = r + 6;
  const g = series(c);
  let from = min;
  zones.forEach((z) => {
    svgEl(
      'path',
      {
        d: ringPath(cx, cy, r * 0.8, r, a(from), Math.max(a(from) + 0.001, a(z.to))),
        fill: z.color,
        stroke: c.theme.halo,
        'stroke-width': 1.5,
      },
      g,
    );
    from = z.to;
  });
  niceDomain([min, max], { min, max, count: 6 }).ticks.forEach((t) => {
    const [x, y] = polar(cx, cy, r * 0.68, a(t));
    text(c, x, y + 4, c.fmt(t), g, { anchor: 'middle', size: 10, fill: c.theme.muted });
  });
  const needle = svgEl('g', { transform: `translate(${cx} ${cy})`, 'data-series': 'value' }, g);
  const hand = svgEl(
    'path',
    {
      d: `M${-r * 0.04} 0L0 ${-r * 0.74}L${r * 0.04} 0Z`,
      fill: c.theme.strong,
      transform: `rotate(${(a(s.value) * 180) / Math.PI})`,
    },
    needle,
  );
  if (c.anim)
    c.animate(
      hand,
      [
        { transform: `rotate(${(-half * 180) / Math.PI}deg)` },
        { transform: `rotate(${(a(s.value) * 180) / Math.PI}deg)` },
      ],
      1200,
      0,
      'cubic-bezier(.34,1.3,.64,1)',
    );
  svgEl('circle', { cx, cy, r: r * 0.07, fill: c.theme.strong }, g);
  const figure = text(c, cx, cy + r * 0.36, '', g, {
    anchor: 'middle',
    size: Math.max(14, r * 0.17),
    weight: 700,
    fill: c.theme.strong,
  });
  counted(c, figure, s.value, s.unit, s.min);

  if (s.name)
    text(c, cx, cy + r * 0.54, fit(s.name, r * 1.3, 12, c.theme.font), g, { anchor: 'middle', fill: c.theme.muted });
}

export const speedometer: ChartDefinition<SpeedometerSpec> = {
  draw,
  describe: (s) => `${s.name ?? ''} ${s.value}${s.unit ?? ''}`.trim(),
  table: (s) => [
    ['Name', 'Value'],
    [s.name ?? '', s.value],
  ],
};
