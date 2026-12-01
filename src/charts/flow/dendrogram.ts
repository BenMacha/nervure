import { clickable, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { tidyTree } from '../../core/layered.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { DendrogramSpec } from '../../specs/flow.ts';
import { series, grow, trace } from '../shared.ts';
import type { TreeNode } from '../../types.ts';

const pairs = (n: TreeNode, parent: string): string[][] => [
  [parent, n.name],
  ...(n.children ?? []).flatMap((k) => pairs(k, n.name)),
];

function draw(c: Ctx, s: DendrogramSpec): void {
  const t = tidyTree(s.root, (n) => (c.view.folded.has(n) ? [] : (n.children ?? [])));
  const leafRoom = Math.min(
    c.w * 0.3,
    16 +
      Math.max(0, ...t.nodes.filter((p) => p.depth === t.depth).map((p) => textWidth(p.node.name, 11, c.theme.font))),
  );
  const rootRoom = Math.min(c.w * 0.2, 14 + textWidth(s.root.name, 11, c.theme.font));
  const x = (d: number) => rootRoom + (t.depth ? (d / t.depth) * (c.w - rootRoom - leafRoom) : 0);
  const y = (a: number) => ((a + 0.5) / Math.max(1, t.leaves)) * c.h;
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  const gap = c.h / Math.max(1, t.leaves);
  t.nodes.forEach((p) => {
    if (p.parent) {
      const x0 = x(p.parent.depth);
      const x1 = x(p.depth);
      const m = (x0 + x1) / 2;
      trace(
        c,
        svgEl(
          'path',
          {
            d: `M${x0} ${y(p.parent.at)}C${m} ${y(p.parent.at)} ${m} ${y(p.at)} ${x1} ${y(p.at)}`,
            fill: 'none',
            stroke: c.theme.muted,
            'stroke-opacity': 0.6,
            'stroke-width': 1.3,
          },
          links,
        ),
        p.depth * 180,
        500,
      );
    }
  });
  t.nodes.forEach((p) => {
    const kids = p.node.children?.length ?? 0;
    const color = c.color(p.node.name, p.node.color, p.depth);
    const e = svgEl(
      'circle',
      {
        cx: x(p.depth),
        cy: y(p.at),
        r: kids ? 5 : 3.5,
        fill: color,
        'fill-opacity': c.view.folded.has(p.node) ? 0.45 : 1,
        stroke: c.theme.halo,
        'data-series': p.node.name,
      },
      g,
    );
    grow(c, e, x(p.depth), y(p.at), '', p.depth * 180);
    if (kids)
      clickable(e, p.node.name, () => {
        if (!c.view.folded.delete(p.node)) c.view.folded.add(p.node);
        c.redraw();
      });
    if (gap < 9 && !kids) return;
    const left = p.depth === 0;
    const label = text(
      c,
      x(p.depth) + (left ? -9 : 9),
      y(p.at) + 4,
      fit(p.node.name, left ? rootRoom - 10 : kids ? 120 : leafRoom - 10, 11, c.theme.font),
      g,
      { anchor: left ? 'end' : 'start', size: 11 },
    );
    label.setAttribute('paint-order', 'stroke');
    label.setAttribute('stroke', c.theme.surface);
    label.setAttribute('stroke-width', '3');
  });
}

export const dendrogram: ChartDefinition<DendrogramSpec> = {
  draw,
  describe: (s) => s.root.name,
  table: (s) => [['Parent', 'Name'], ...pairs(s.root, '')],
};
