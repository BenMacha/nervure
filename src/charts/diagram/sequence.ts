import { inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { SequenceSpec } from '../../specs/diagram.ts';
import { series, appear, centred, arrow } from '../shared.ts';

function draw(c: Ctx, s: SequenceSpec): void {
  const n = s.actors.length;
  if (!n) return;
  const F = c.theme.font;
  const x = (i: number) => ((i + 0.5) / n) * c.w;
  const top = 34;
  const step = (c.h - top - 12) / Math.max(1, s.messages.length);
  const head = arrow(c, c.theme.label);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  s.actors.forEach((a, i) => {
    const color = c.color(a, undefined, i);
    const w = Math.max(10, Math.min(140, c.w / n - 12));
    svgEl(
      'line',
      {
        x1: x(i),
        x2: x(i),
        y1: 28,
        y2: c.h - 4,
        stroke: c.theme.muted,
        'stroke-dasharray': '3 4',
        'stroke-opacity': 0.7,
      },
      back,
    );
    svgEl('rect', { x: x(i) - w / 2, y: 2, width: w, height: 26, rx: 5, fill: color }, back);
    centred(c, back, a, x(i), 15, w - 8, { size: 12, weight: 600, fill: inkOn(color), lines: 1 });
  });
  s.messages.forEach((m, i) => {
    const a = s.actors.indexOf(m.from);
    const b = s.actors.indexOf(m.to);
    if (a < 0 || b < 0) return;
    const y = top + (i + 0.72) * step;
    const e = svgEl('g', { 'data-series': m.from }, g);
    const own = a === b;
    const right = b > a ? 1 : -1;
    const d = own
      ? `M${x(a)} ${y - step * 0.2}h26v${step * 0.36}H${x(a) + 4}`
      : `M${x(a) + right * 3} ${y}H${x(b) - right * 4}`;
    svgEl(
      'path',
      {
        d,
        fill: 'none',
        stroke: c.theme.label,
        'stroke-width': 1.4,
        'stroke-dasharray': m.dashed ? '5 4' : undefined,
        'marker-end': head,
      },
      e,
    );
    const room = own ? c.w - x(a) - 36 : Math.abs(x(b) - x(a)) - 10;
    const t = text(
      c,
      own ? x(a) + 32 : (x(a) + x(b)) / 2,
      y - (own ? 0 : 5),
      fit(m.text, Math.max(20, room), 11, F),
      e,
      { anchor: own ? 'start' : 'middle', size: 11 },
    );
    t.setAttribute('style', `paint-order:stroke;stroke:${c.theme.surface};stroke-width:3px`);
    appear(c, e, i * 180);
  });
}

export const sequence: ChartDefinition<SequenceSpec> = {
  draw,
  describe: (s) => s.actors.join(', '),
  table: (s) => [['From', 'To', 'Message'], ...s.messages.map((m) => [m.from, m.to, m.text])],
};
