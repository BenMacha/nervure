import { inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { barPath } from '../../core/path.ts';
import { layeredLayout } from '../../core/layered.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ErSpec } from '../../specs/diagram.ts';
import { series, trace, appear } from '../shared.ts';

function draw(c: Ctx, s: ErSpec): void {
  const l = layeredLayout(
    s.entities.map((e) => e.name),
    s.relations,
  );
  const column = c.w / Math.max(1, l.layers.length);
  const w = Math.max(30, Math.min(170, column * 0.68));
  const place = new Map<string, { x: number; y: number; h: number }>();
  const line = 16;
  l.layers.forEach((names, k) => {
    const heights = names.map((name) => 24 + line * (s.entities.find((e) => e.name === name)?.fields.length ?? 0) + 6);
    const all = heights.reduce((a, b) => a + b, 0);
    const gap = Math.max(6, (c.h - all) / (names.length + 1));
    let y = Math.max(0, all + gap * (names.length + 1) > c.h ? 0 : gap);
    names.forEach((name, i) => {
      place.set(name, { x: (k + 0.5) * column - w / 2, y, h: heights[i] });
      y += heights[i] + gap;
    });
  });
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  s.relations.forEach((r, i) => {
    const a = place.get(r.from);
    const b = place.get(r.to);
    if (!a || !b) return;
    const right = b.x >= a.x;
    const [x0, y0, x1, y1] = [a.x + (right ? w : 0), a.y + a.h / 2, b.x + (right ? 0 : w), b.y + b.h / 2];
    const m = (x0 + x1) / 2;
    trace(
      c,
      svgEl(
        'path',
        {
          d: `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`,
          fill: 'none',
          stroke: c.theme.muted,
          'stroke-width': 1.4,
        },
        links,
      ),
      300 + i * 80,
      600,
    );
    [
      [x0, y0],
      [x1, y1],
    ].forEach(([x, y]) => {
      svgEl(
        'circle',
        { cx: x, cy: y, r: 3.5, fill: c.theme.surface, stroke: c.theme.muted, 'stroke-width': 1.4 },
        links,
      );
    });
    if (r.label)
      text(c, m, (y0 + y1) / 2 - 4, r.label, links, { anchor: 'middle', size: 11, fill: c.theme.strong }).setAttribute(
        'style',
        `paint-order:stroke;stroke:${c.theme.surface};stroke-width:4px`,
      );
  });
  s.entities.forEach((e, i) => {
    const p = place.get(e.name);
    if (!p) return;
    const color = c.color(e.name, e.color, i);
    const box = svgEl('g', { 'data-series': e.name }, g);
    svgEl(
      'rect',
      { x: p.x, y: p.y, width: w, height: p.h, rx: 5, fill: c.theme.surface, stroke: color, 'stroke-width': 1.5 },
      box,
    );
    svgEl('path', { d: barPath(p.x, p.y, w, 24, 5, 'top'), fill: color }, box);
    text(c, p.x + 9, p.y + 16, fit(e.name, w - 14, 12, c.theme.font), box, { weight: 700, fill: inkOn(color) });
    e.fields.forEach((f, k) => {
      text(c, p.x + 9, p.y + 24 + line * (k + 0.8), fit(f, w - 14, 11, c.theme.font), box, { size: 11 });
    });
    appear(c, box, i * 100);
  });
}

export const er: ChartDefinition<ErSpec> = {
  draw,
  describe: (s) => s.entities.map((e) => e.name).join(', '),
  table: (s) => [['Entity', 'Field'], ...s.entities.flatMap((e) => e.fields.map((f) => [e.name, f]))],
};
