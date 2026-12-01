import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ThermometerSpec } from '../../specs/circular.ts';
import { series, grow, tips, counted } from '../shared.ts';

function draw(c: Ctx, s: ThermometerSpec): void {
  const domain = niceDomain([s.min ?? 0, s.max ?? 100, s.value], {
    min: s.min ?? Math.min(0, s.value),
    max: s.max ?? Math.max(100, s.value),
    count: 6,
  });
  const color = c.color('value', s.color, 1);
  const cx = c.w / 2 - 10;
  const bulb = Math.min(24, c.h * 0.1);
  const tube = bulb * 0.62;
  const bottom = c.h - bulb - 4;
  const y = linear(domain, bottom - bulb * 0.8, tube + 6);
  const v = Math.max(domain.min, Math.min(domain.max, s.value));
  const g = series(c);
  svgEl(
    'path',
    {
      d: `M${cx - tube} ${tube + 6}a${tube} ${tube} 0 0 1 ${2 * tube} 0V${bottom - bulb * 0.75}a${bulb} ${bulb} 0 1 1 ${-2 * tube} 0Z`,
      fill: c.theme.grid,
      'fill-opacity': 0.35,
      stroke: c.theme.muted,
    },
    g,
  );
  svgEl('circle', { cx, cy: bottom, r: bulb * 0.78, fill: color }, g);
  const e = svgEl(
    'rect',
    {
      x: cx - tube * 0.5,
      y: y(v),
      width: tube,
      height: Math.max(0, bottom - y(v)),
      rx: tube / 2,
      fill: color,
      'data-series': 'value',
    },
    g,
  );
  grow(c, e, 0, bottom, 'Y', 0, 1100);
  domain.ticks.forEach((t) => {
    svgEl('line', { x1: cx + tube + 4, x2: cx + tube + 10, y1: y(t), y2: y(t), stroke: c.theme.muted }, g);
    text(c, cx + tube + 14, y(t) + 4, c.fmt(t), g, { size: 11 });
  });
  const figure = text(c, cx - tube - 10, y(v) + 6, '', g, {
    anchor: 'end',
    size: 18,
    weight: 700,
    fill: c.theme.strong,
  });
  counted(c, figure, s.value, s.unit, s.min);

  tips(c, e, `${c.fmt(s.value)}${s.unit ?? ''}`);
}

export const thermometer: ChartDefinition<ThermometerSpec> = {
  draw,
  describe: (s) => `${s.value}${s.unit ?? ''}`,
  table: (s) => [['Value'], [s.value]],
};
