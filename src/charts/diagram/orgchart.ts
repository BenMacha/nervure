import { tidyTree } from '../../core/layered.ts';
import { clickable, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { OrgChartSpec, OrgNode } from '../../specs/diagram.ts';
import { series, grow, trace, centred } from '../shared.ts';

const pairs = (n: OrgNode, parent: string): string[][] => [
  [parent, n.name],
  ...(n.children ?? []).flatMap((k) => pairs(k, n.name)),
];

function draw(c: Ctx, s: OrgChartSpec): void {
  const t = tidyTree<OrgNode>(s.root, (n) => (c.view.folded.has(n) ? [] : (n.children ?? [])));
  const step = c.w / Math.max(1, t.leaves);
  const row = c.h / (t.depth + 1);
  const w = Math.max(20, Math.min(150, step * 0.9));
  const h = Math.max(16, Math.min(52, row * 0.6));
  const x = (a: number) => (a + 0.5) * step;
  const y = (d: number) => (d + 0.5) * row;
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  t.nodes.forEach((p) => {
    if (!p.parent) return;
    const m = (y(p.parent.depth) + y(p.depth)) / 2;
    trace(
      c,
      svgEl(
        'path',
        {
          d: `M${x(p.parent.at)} ${y(p.parent.depth) + h / 2}V${m}H${x(p.at)}V${y(p.depth) - h / 2}`,
          fill: 'none',
          stroke: c.theme.muted,
          'stroke-width': 1.3,
        },
        links,
      ),
      p.depth * 180,
      450,
    );
  });
  t.nodes.forEach((p) => {
    const color = c.color(p.node.name, p.node.color, p.depth);
    const e = svgEl('g', { 'data-series': p.node.name }, g);
    svgEl(
      'rect',
      {
        x: x(p.at) - w / 2,
        y: y(p.depth) - h / 2,
        width: w,
        height: h,
        rx: 6,
        fill: c.theme.surface,
        stroke: color,
        'stroke-width': 1.5,
      },
      e,
    );
    svgEl('rect', { x: x(p.at) - w / 2, y: y(p.depth) - h / 2, width: 4, height: h, fill: color }, e);
    const role = p.node.role && h > 34 ? p.node.role : '';
    centred(c, e, p.node.name, x(p.at) + 2, y(p.depth) - (role ? 8 : 0), w - 14, {
      size: 11,
      weight: 600,
      fill: c.theme.strong,
      lines: role || h < 30 ? 1 : 2,
    });
    if (role) centred(c, e, role, x(p.at) + 2, y(p.depth) + 9, w - 14, { size: 10, fill: c.theme.muted, lines: 1 });
    grow(c, e, x(p.at), y(p.depth), '', p.depth * 180, 400);
    if (p.node.children?.length)
      clickable(e, p.node.name, () => {
        if (!c.view.folded.delete(p.node)) c.view.folded.add(p.node);
        c.redraw();
      });
  });
}

export const orgchart: ChartDefinition<OrgChartSpec> = {
  draw,
  describe: (s) => s.root.name,
  table: (s) => [['Parent', 'Name'], ...pairs(s.root, '')],
};
