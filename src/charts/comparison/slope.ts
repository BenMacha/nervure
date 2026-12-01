import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { SlopeSpec } from '../../specs/comparison.ts';
import { series, trace, tips, row } from '../shared.ts';

function draw(c: Ctx, s: SlopeSpec): void {
  const F = c.theme.font;
  const domain = niceDomain(s.data.flatMap((d) => [d.from, d.to]));
  const y = linear(domain, c.h - 16, 34);
  const label = (d: SlopeSpec['data'][number], v: number) => `${d.name}  ${c.fmt(v)}`;
  const room = Math.min(
    c.w * 0.34,
    16 + Math.max(0, ...s.data.map((d) => textWidth(label(d, Math.max(d.from, d.to)), 11, F))),
  );
  const x = [room, c.w - room];
  const g = series(c);
  s.columns.forEach((name, i) => {
    text(c, x[i], 16, name, c.svg, { anchor: 'middle', weight: 600, fill: c.theme.strong });
    svgEl('line', { x1: x[i], x2: x[i], y1: 26, y2: c.h - 6, stroke: c.theme.grid }, g);
  });
  const spread = (side: 'from' | 'to') => {
    const at = new Map<string, number>();
    let last = -Infinity;
    [...s.data]
      .sort((a, b) => y(a[side]) - y(b[side]))
      .forEach((d) => {
        last = Math.max(last + 13, y(d[side]));
        at.set(d.name, last);
      });
    return at;
  };
  const places = { from: spread('from'), to: spread('to') };
  s.data.forEach((d, i) => {
    const color = c.color(d.name, d.color, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    trace(
      c,
      svgEl('line', { x1: x[0], x2: x[1], y1: y(d.from), y2: y(d.to), stroke: color, 'stroke-width': 2.2 }, e),
      i * 80,
    );
    (['from', 'to'] as const).forEach((side, k) => {
      svgEl('circle', { cx: x[k], cy: y(d[side]), r: 4.5, fill: color, stroke: c.theme.halo, 'stroke-width': 1.5 }, e);
      text(c, x[k] + (k ? 10 : -10), (places[side].get(d.name) ?? 0) + 4, fit(label(d, d[side]), room - 14, 11, F), e, {
        anchor: k ? 'start' : 'end',
        size: 11,
      });
    });
    tips(c, e, d.name, [row(c, color, s.columns[0], d.from), row(c, color, s.columns[1], d.to)]);
  });
}

export const slope: ChartDefinition<SlopeSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.from} to ${d.to}`).join(', '),
  table: (s) => [['Name', ...s.columns], ...s.data.map((d) => [d.name, d.from, d.to])],
};
