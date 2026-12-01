import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { EventsSpec } from '../../specs/diagram.ts';
import { series, trace, appear, centred } from '../shared.ts';

function draw(c: Ctx, s: EventsSpec): void {
  const n = s.data.length;
  if (!n) return;
  const cy = c.h / 2;
  const w = c.w / n;
  const g = series(c);
  trace(c, svgEl('path', { d: `M0 ${cy}H${c.w}`, stroke: c.theme.muted, 'stroke-width': 2, fill: 'none' }, g));
  const arm = Math.max(8, Math.min(34, c.h * 0.12));
  s.data.forEach((d, i) => {
    const up = i % 2 === 0;
    const x = (i + 0.5) * w;
    const color = c.color(d.text, d.color, i);
    const e = svgEl('g', { 'data-series': d.text }, g);
    const y = cy + (up ? -arm : arm);
    svgEl('line', { x1: x, x2: x, y1: cy, y2: y, stroke: color, 'stroke-width': 1.5 }, e);
    svgEl('circle', { cx: x, cy, r: 6, fill: color, stroke: c.theme.halo, 'stroke-width': 2 }, e);
    text(c, x, up ? cy + 24 : cy - 14, d.date, e, { anchor: 'middle', size: 11, weight: 700, fill: c.theme.strong });
    centred(c, e, d.text, x, y + (up ? -26 : 26), w * 1.7 - 10, { size: 11, lines: 4 });
    appear(c, e, 200 + i * 140);
  });
}

export const events: ChartDefinition<EventsSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.date} ${d.text}`).join(', '),
  table: (s) => [['Date', 'Event'], ...s.data.map((d) => [d.date, d.text])],
};
