import { tidyTree } from '../../core/layered.ts';
import { inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { MindMapSpec } from '../../specs/diagram.ts';
import { series, trace, appear, centred } from '../shared.ts';
import type { TreeNode } from '../../types.ts';

const pairs = (n: TreeNode, parent: string): string[][] => [
  [parent, n.name],
  ...(n.children ?? []).flatMap((k) => pairs(k, n.name)),
];

function draw(c: Ctx, s: MindMapSpec): void {
  const kids = s.root.children ?? [];
  const cut = Math.ceil(kids.length / 2);
  const cx = c.w / 2;
  const cy = c.h / 2;
  const F = c.theme.font;
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  const rootW = Math.min(c.w * 0.28, textWidth(s.root.name, 13, F) + 30);
  (
    [
      [kids.slice(0, cut), 1],
      [kids.slice(cut), -1],
    ] as const
  ).forEach(([branches, side]) => {
    if (!branches.length) return;
    const t = tidyTree<TreeNode>({ name: '', children: [...branches] }, (n) => n.children ?? []);
    const step = c.h / Math.max(1, t.leaves);
    const room = (c.w / 2 - rootW / 2) / Math.max(1, t.depth);
    const x = (d: number) => cx + side * (rootW / 2 + (d - 0.62) * room);
    const y = (a: number) => (a + 0.5) * step;
    const colors = new Map<TreeNode, string>();
    t.nodes.forEach((p) => {
      if (!p.parent) return;
      const first = p.depth === 1;
      const color = c.color(p.node.name, p.node.color ?? colors.get(p.parent.node), first ? kids.indexOf(p.node) : 0);
      colors.set(p.node, color);
      const [x0, y0] = first ? [cx + (side * rootW) / 2, cy] : [x(p.depth - 1), y(p.parent.at)];
      const start = first ? x0 : x0 + side * Math.min(room * 0.5, textWidth(p.parent.node.name, 11, F) / 2 + 6);
      const x1 = x(p.depth) - side * (first ? Math.min(room * 0.45, textWidth(p.node.name, 11, F) / 2 + 8) : 0);
      const m = (start + x1) / 2;
      trace(
        c,
        svgEl(
          'path',
          {
            d: `M${start} ${y0}C${m} ${y0} ${m} ${y(p.at)} ${x1} ${y(p.at)}`,
            fill: 'none',
            stroke: color,
            'stroke-width': Math.max(1.2, 3.5 - p.depth),
            'stroke-linecap': 'round',
          },
          links,
        ),
        p.depth * 200,
        500,
      );
      const label = fit(p.node.name, room * (first ? 0.86 : 0.8), 11, F);
      const e = svgEl('g', { 'data-series': p.node.name }, g);
      if (first) {
        const w = textWidth(label, 11, F) + 16;
        svgEl('rect', { x: x(1) - w / 2, y: y(p.at) - 11, width: w, height: 22, rx: 11, fill: color }, e);
        text(c, x(1), y(p.at) + 4, label, e, { anchor: 'middle', size: 11, weight: 600, fill: inkOn(color) });
      } else if (step > 9)
        text(c, x(p.depth) + side * 4, y(p.at) + 4, label, e, { anchor: side > 0 ? 'start' : 'end', size: 11 });
      appear(c, e, p.depth * 200 + 200);
    });
  });
  const color = c.color(s.root.name, s.root.color, 0);
  svgEl(
    'rect',
    { x: cx - rootW / 2, y: cy - 18, width: rootW, height: 36, rx: 18, fill: color, 'data-series': s.root.name },
    g,
  );
  centred(c, g, s.root.name, cx, cy, rootW - 16, { size: 13, weight: 700, fill: inkOn(color), lines: 2 });
}

export const mindmap: ChartDefinition<MindMapSpec> = {
  draw,
  describe: (s) => s.root.name,
  table: (s) => [['Parent', 'Name'], ...pairs(s.root, '')],
};
