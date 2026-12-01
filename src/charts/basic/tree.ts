import { clickable, hover, SIZE, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { polar } from '../../core/path.ts';
import { series } from '../shared.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TreeSpec, TreeNode } from '../../types.ts';

const treeRows = (n: TreeNode, parent: string): string[][] => [
  [parent, n.name],
  ...(n.children ?? []).flatMap((k) => treeRows(k, n.name)),
];

function draw(c: Ctx, s: TreeSpec): void {
  interface Placed {
    node: TreeNode;
    depth: number;
    a: number;
    parent?: Placed;
  }
  const all: Placed[] = [];
  let leaves = 0;
  let deepest = 0;
  const open = (node: TreeNode) => (c.view.folded.has(node) ? [] : (node.children ?? []));
  const walk = (node: TreeNode, depth: number, parent?: Placed): Placed => {
    const me: Placed = { node, depth, a: 0, parent };
    all.push(me);
    deepest = Math.max(deepest, depth);
    const kids = open(node).map((k) => walk(k, depth + 1, me));
    me.a = kids.length ? (kids[0].a + kids[kids.length - 1].a) / 2 : leaves++;
    return me;
  };
  walk(s.root, 0);
  const cx = c.w / 2;
  const cy = c.h / 2;
  const labelDepth = s.labelDepth ?? 1;
  const R = Math.max(20, Math.min(c.w, c.h) / 2 - (deepest <= labelDepth ? 70 : 14));
  const angle = (p: Placed) => ((p.a + 0.5) / Math.max(1, leaves)) * Math.PI * 2;
  const at = (p: Placed): [number, number] =>
    p.depth === 0 ? [cx, cy] : polar(cx, cy, (p.depth / Math.max(1, deepest)) * R, angle(p));
  const links = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  all.forEach((p) => {
    if (!p.parent) return;
    const [x, y] = at(p);
    const [px, py] = at(p.parent);
    const [mx, my] = polar(cx, cy, ((p.depth - 0.5) / Math.max(1, deepest)) * R, angle(p));
    const l = svgEl(
      'path',
      { d: `M${px} ${py}Q${mx} ${my} ${x} ${y}`, fill: 'none', stroke: c.theme.grid, 'stroke-width': 1.2 },
      links,
    );
    if (c.anim) c.animate(l, [{ opacity: 0 }, { opacity: 1 }], 400, 150 + p.depth * 200);
  });
  all.forEach((p, i) => {
    const [x, y] = at(p);
    const kids = p.node.children?.length ?? 0;
    const folded = c.view.folded.has(p.node);
    const color = c.color(p.node.name, p.node.color, p.depth);
    const e = svgEl(
      'circle',
      {
        cx: x,
        cy: y,
        r: [13, 8, 6, 4][Math.min(3, p.depth)],
        fill: color,
        'fill-opacity': folded ? 0.45 : 1,
        stroke: c.theme.halo,
        'stroke-width': 1.5,
      },
      g,
    );
    if (c.anim) {
      e.style.transformOrigin = `${x}px ${y}px`;
      c.animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 400, p.depth * 200 + Math.min(300, i * 2));
    }
    hover(c, e, (px, py) => c.tip(px, py, p.node.name, kids ? [{ name: String(kids) }] : []));
    if (kids)
      clickable(e, p.node.name, () => {
        if (folded) c.view.folded.delete(p.node);
        else c.view.folded.add(p.node);
        c.redraw();
      });
    if (p.depth <= labelDepth) {
      const right = p.depth === 0 || Math.sin(angle(p)) >= 0;
      const t =
        p.depth === 0
          ? text(c, x, y - 18, fit(p.node.name, 180, SIZE, c.theme.font), g, {
              anchor: 'middle',
              weight: 700,
              fill: c.theme.strong,
            })
          : text(c, x + (right ? 11 : -11), y + 4, fit(p.node.name, 120, 10, c.theme.font), g, {
              anchor: right ? 'start' : 'end',
              size: 10,
            });
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke', c.theme.surface);
      t.setAttribute('stroke-width', '3');
      t.setAttribute('pointer-events', 'none');
    }
  });
}

export const tree: ChartDefinition<TreeSpec> = {
  draw,
  describe: (s) => s.root.name,
  table: (s) => [['Parent', 'Name'], ...treeRows(s.root, '')],
};
