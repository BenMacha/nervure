import { clickable, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { layeredLayout } from '../../core/layered.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { FlowchartSpec } from '../../specs/diagram.ts';
import { series, grow, appear, centred, arrow } from '../shared.ts';
import { shapePath } from './shapes.ts';

function draw(c: Ctx, s: FlowchartSpec): void {
  if (!s.nodes.length) return;
  const across = s.direction === 'right';
  const l = layeredLayout(
    s.nodes.map((n) => n.id),
    s.links,
  );
  const widest = Math.max(1, ...l.layers.map((x) => x.length));
  const main = (across ? c.w : c.h) / l.layers.length;
  const side = (across ? c.h : c.w) / widest;
  const w = Math.max(24, Math.min(170, across ? main * 0.66 : side * 0.84));
  const h = Math.max(16, Math.min(62, across ? side * 0.62 : main * 0.56));
  const place = new Map<string, [number, number]>();
  l.layers.forEach((ids, k) => {
    ids.forEach((id, i) => {
      const cross = ((i + 0.5) / ids.length) * (across ? c.h : c.w);
      const along = (k + 0.5) * main;
      place.set(id, across ? [along, cross] : [cross, along]);
    });
  });
  const head = arrow(c, c.theme.muted);
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  const layerOf = (id: string) => l.nodes.get(id)?.layer ?? 0;
  s.links.forEach((e, i) => {
    const a = place.get(e.from);
    const b = place.get(e.to);
    if (!a || !b || e.from === e.to) return;
    const gap = layerOf(e.to) - layerOf(e.from);
    let d: string;
    let mid: [number, number];
    if (gap === 1) {
      const [x0, y0, x1, y1] = across
        ? [a[0] + w / 2, a[1], b[0] - w / 2, b[1]]
        : [a[0], a[1] + h / 2, b[0], b[1] - h / 2];
      const m = across ? (x0 + x1) / 2 : (y0 + y1) / 2;
      d = across ? `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}` : `M${x0} ${y0}C${x0} ${m} ${x1} ${m} ${x1} ${y1}`;
      mid = [(x0 + x1) / 2, (y0 + y1) / 2];
    } else {
      // Back, or over some layers: the line goes round by the side.
      const out = across ? 1 : b[0] >= c.w / 2 && a[0] >= c.w / 2 ? 1 : -1;
      const [x0, y0, x1, y1] = across
        ? [a[0], a[1] + h / 2, b[0], b[1] + h / 2]
        : [a[0] + (out * w) / 2, a[1], b[0] + (out * w) / 2, b[1]];
      const far = across
        ? Math.min(c.h - 4, Math.max(y0, y1) + side * 0.45)
        : Math.max(4, Math.min(c.w - 4, (out > 0 ? Math.max(x0, x1) : Math.min(x0, x1)) + out * side * 0.3));
      d = across
        ? `M${x0} ${y0}C${x0} ${far} ${x1} ${far} ${x1} ${y1}`
        : `M${x0} ${y0}C${far} ${y0} ${far} ${y1} ${x1} ${y1}`;
      mid = across ? [(x0 + x1) / 2, (y0 + y1) / 8 + far * 0.75] : [(x0 + x1) / 8 + far * 0.75, (y0 + y1) / 2];
    }
    const line = svgEl(
      'path',
      {
        d,
        fill: 'none',
        stroke: c.theme.muted,
        'stroke-width': 1.4,
        'stroke-dasharray': e.dashed ? '5 4' : undefined,
        'marker-end': head,
      },
      links,
    );
    appear(c, line, 200 + i * 60);
    if (e.label) {
      const t = text(c, mid[0], mid[1] + 4, e.label, links, { anchor: 'middle', size: 11, fill: c.theme.strong });
      t.setAttribute('style', `paint-order:stroke;stroke:${c.theme.surface};stroke-width:4px`);
    }
  });
  s.nodes.forEach((n, i) => {
    const p = place.get(n.id);
    if (!p) return;
    const color = c.color(n.id, n.color, 0);
    const shape = n.shape ?? 'box';
    const grown = shape === 'diamond' ? 1.22 : 1;
    const e = svgEl('g', { 'data-series': n.id }, g);
    svgEl(
      'path',
      {
        d: shapePath(shape, p[0], p[1], Math.min(w * grown, side * (across ? 99 : 0.98)), h * grown),
        fill: color,
        'fill-opacity': 0.14,
        stroke: color,
        'stroke-width': 1.5,
      },
      e,
    );
    centred(c, e, n.label, p[0], p[1], w * (shape === 'diamond' ? 0.72 : 0.86), {
      size: 11,
      fill: c.theme.strong,
      lines: h > 40 ? 3 : h > 26 ? 2 : 1,
    });
    grow(c, e, p[0], p[1], '', layerOf(n.id) * 130 + i * 10, 400);
    if (s.onNodeClick)
      clickable(e, n.label, () => {
        s.onNodeClick?.(n.id);
      });
  });
}

export const flowchart: ChartDefinition<FlowchartSpec> = {
  draw,
  describe: (s) => s.nodes.map((n) => n.label).join(', '),
  table: (s) => [['From', 'To', 'Label'], ...s.links.map((l) => [l.from, l.to, l.label ?? ''])],
};
