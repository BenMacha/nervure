import { isNum, SIZE, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { polar } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { counted } from '../shared.ts';
import type { GaugeSpec } from '../../types.ts';

function draw(c: Ctx, s: GaugeSpec): void {
  const color = c.color(s.name ?? 'value', s.color, 0);
  const max = s.max ?? 100;
  const f = Math.max(0, Math.min(1, s.value / (max || 1)));
  const r = Math.max(10, Math.min(c.w / 2 - 12, c.h - 46));
  const cx = c.w / 2;
  const cy = Math.min(c.h - 30, (c.h + r) / 2);
  const w = r * 0.4;
  const arc = `M${cx - r + w / 2} ${cy}A${r - w / 2} ${r - w / 2} 0 0 1 ${cx + r - w / 2} ${cy}`;
  svgEl('path', { d: arc, fill: 'none', stroke: c.theme.grid, 'stroke-width': w }, c.svg);
  if (f > 0) {
    const p = svgEl(
      'path',
      {
        d: arc,
        fill: 'none',
        stroke: color,
        'stroke-width': w,
        pathLength: 1,
        'stroke-dasharray': `${f} 2`,
        'data-part': 'series',
      },
      c.svg,
    );
    if (c.anim) c.animate(p, [{ strokeDasharray: '0 2' }, { strokeDasharray: `${f} 2` }], 1100);
  }
  if (isNum(s.target)) {
    const a = Math.PI * (Math.max(0, Math.min(1, s.target / (max || 1))) - 0.5);
    const [x1, y1] = polar(cx, cy, r - w - 5, a);
    const [x2, y2] = polar(cx, cy, r + 5, a);
    svgEl('line', { x1, y1, x2, y2, stroke: c.theme.strong, 'stroke-width': 3, 'data-part': 'target' }, c.svg);
  }
  const figure = text(c, cx, cy - 6, '', c.svg, { anchor: 'middle', size: 24, weight: 700 });
  counted(c, figure, s.value, s.unit);
  if (s.name)
    text(c, cx, cy + 20, fit(s.name, c.w - 8, SIZE, c.theme.font), c.svg, { anchor: 'middle', fill: c.theme.muted });
}

export const gauge: ChartDefinition<GaugeSpec> = {
  draw,
  describe: (s) => `${s.name ?? ''} ${s.value}${s.unit ?? ''}`.trim(),
  table: (s) => [
    ['Name', 'Value'],
    [s.name ?? '', s.value],
  ],
};
