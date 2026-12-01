import { inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { FishboneSpec } from '../../specs/diagram.ts';
import { series, trace, appear, centred } from '../shared.ts';

function draw(c: Ctx, s: FishboneSpec): void {
  const F = c.theme.font;
  const head = Math.max(30, Math.min(c.w * 0.24, textWidth(s.effect, 13, F) + 26));
  const cy = c.h / 2;
  const end = c.w - head;
  const g = series(c);
  trace(c, svgEl('path', { d: `M4 ${cy}H${end}`, stroke: c.theme.strong, 'stroke-width': 3, fill: 'none' }, g));
  const color0 = c.color(s.effect, undefined, 0);
  svgEl(
    'path',
    { d: `M${end} ${cy - 26}H${c.w - 14}L${c.w - 2} ${cy}L${c.w - 14} ${cy + 26}H${end}Z`, fill: color0 },
    g,
  );
  centred(c, g, s.effect, end + head / 2 - 4, cy, Math.max(10, head - 24), {
    size: 13,
    weight: 700,
    fill: inkOn(color0),
  });
  const columns = Math.ceil(s.causes.length / 2);
  const step = (end - 16) / Math.max(1, columns);
  const tall = Math.max(10, cy - 26);
  s.causes.forEach((cause, i) => {
    const up = i % 2 === 0;
    const base = end - Math.floor(i / 2) * step - 8;
    const lean = Math.min(step * 0.4, tall * 0.5);
    const top = cy + (up ? -tall : tall);
    const color = c.color(cause.name, cause.color, i + 1);
    const e = svgEl('g', { 'data-series': cause.name }, g);
    svgEl('path', { d: `M${base} ${cy}L${base - lean} ${top}`, stroke: color, 'stroke-width': 2.2, fill: 'none' }, e);
    text(c, base - lean, top + (up ? -8 : 17), fit(cause.name, step - 10, 12, F), e, {
      anchor: 'middle',
      weight: 600,
      fill: c.theme.strong,
    });
    cause.items.forEach((item, k) => {
      const t = (k + 1) / (cause.items.length + 1);
      const x = base - lean * t;
      const y = cy + (top - cy) * t;
      const w = Math.max(8, Math.min(step * 0.62, textWidth(item, 10, F) + 6));
      svgEl('line', { x1: x, x2: x - w, y1: y, y2: y, stroke: color, 'stroke-opacity': 0.6 }, e);
      text(c, x - w, y - 3, fit(item, w, 10, F), e, { size: 10 });
    });
    appear(c, e, 400 + i * 120);
  });
}

export const fishbone: ChartDefinition<FishboneSpec> = {
  draw,
  describe: (s) => `${s.effect}: ${s.causes.map((x) => x.name).join(', ')}`,
  table: (s) => [['Cause', 'Detail'], ...s.causes.flatMap((x) => x.items.map((i) => [x.name, i]))],
};
