import { clickable, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TidyTreeSpec } from '../../specs/flow.ts';
import type { TreeNode } from '../../types.ts';
import { grow, series, tips, trace } from '../shared.ts';
import { walkTree } from '../diagram/scaled.ts';

interface Placed {
  node: TreeNode;
  depth: number;
  y: number;
  kids: Placed[];
  parent?: Placed;
  /** Highest and lowest row taken at each level below, from this node. */
  top: number[];
  bottom: number[];
}

/**
 * Tidy layout: each subtree is pushed against the one before it as close as its outline allows,
 * then the parent goes to the middle of its children.
 */
export function tidy(root: TreeNode, open: (n: TreeNode) => TreeNode[]): { nodes: Placed[]; depth: number } {
  const seen = new Set<TreeNode>();
  const nodes: Placed[] = [];
  let deepest = 0;
  const shift = (p: Placed, dy: number): void => {
    p.y += dy;
    p.kids.forEach((k) => shift(k, dy));
  };
  const build = (node: TreeNode, depth: number, parent?: Placed): Placed => {
    seen.add(node);
    const me: Placed = { node, depth, y: 0, kids: [], parent, top: [0], bottom: [0] };
    nodes.push(me);
    deepest = Math.max(deepest, depth);
    const kids = depth < 64 ? open(node).filter((k) => !seen.has(k)) : [];
    for (const k of kids) {
      const kid = build(k, depth + 1, me);
      const prev = me.kids.at(-1);
      if (prev) {
        // Lowest point of the siblings so far, against the highest of this one, level by level.
        let need = -Infinity;
        for (let l = 0; l < kid.top.length; l++) {
          const below = Math.max(...me.kids.map((s) => (s.bottom[l] !== undefined ? s.y + s.bottom[l] : -Infinity)));
          need = Math.max(need, below - (kid.y + kid.top[l]) + 1);
        }
        if (need > -Infinity) shift(kid, Math.max(0, need));
      }
      me.kids.push(kid);
    }
    if (me.kids.length) {
      const mid = (me.kids[0].y + me.kids[me.kids.length - 1].y) / 2;
      me.y = mid;
      for (const k of me.kids)
        k.top.forEach((_, l) => {
          const t = k.y + k.top[l] - mid;
          const b = k.y + k.bottom[l] - mid;
          me.top[l + 1] = Math.min(me.top[l + 1] ?? Infinity, t);
          me.bottom[l + 1] = Math.max(me.bottom[l + 1] ?? -Infinity, b);
        });
    }
    return me;
  };
  build(root, 0);
  const min = Math.min(...nodes.map((p) => p.y));
  nodes.forEach((p) => (p.y -= min));
  return { nodes, depth: deepest };
}

const count = (n: TreeNode): number => {
  let k = -1;
  walkTree(n, () => k++);
  return k;
};

function draw(c: Ctx, s: TidyTreeSpec): void {
  // Deep branches start folded; the spec is kept in the view once that is done.
  if (s.open !== undefined && !c.view.folded.has(s))
    walkTree(s.root, (n, d) => {
      if (d >= s.open! && n.children?.length) c.view.folded.add(n);
    });
  c.view.folded.add(s);
  const t = tidy(s.root, (n) => (c.view.folded.has(n) ? [] : (n.children ?? [])));
  const F = c.theme.font;
  const rows = Math.max(...t.nodes.map((p) => p.y)) + 1;
  const leafRoom = Math.min(
    c.w * 0.3,
    16 +
      Math.max(
        0,
        ...t.nodes
          .filter((p) => !p.kids.length)
          .map((p) => textWidth(`${p.node.name}${c.view.folded.has(p.node) ? ` +${count(p.node)}` : ''}`, 11.5, F)),
      ),
  );
  const rootRoom = Math.min(c.w * 0.22, 14 + textWidth(s.root.name, 11, F));
  const x = (d: number) => rootRoom + (t.depth ? (d / t.depth) * Math.max(0, c.w - rootRoom - leafRoom) : 0);
  const gap = c.h / rows;
  const y = (r: number) => (r + 0.5) * gap;
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  const colorOf = (p: Placed): string => {
    let top = p;
    while (top.parent?.parent) top = top.parent;
    return p.depth
      ? c.color(top.node.name, top.node.color, top.parent ? top.parent.kids.indexOf(top) : 0)
      : c.theme.strong;
  };
  t.nodes.forEach((p) => {
    if (!p.parent) return;
    const x0 = x(p.parent.depth);
    const x1 = x(p.depth);
    const m = (x0 + x1) / 2;
    const e = svgEl(
      'path',
      {
        d: `M${x0} ${y(p.parent.y)}C${m} ${y(p.parent.y)} ${m} ${y(p.y)} ${x1} ${y(p.y)}`,
        fill: 'none',
        stroke: colorOf(p),
        'stroke-opacity': 0.45,
        'stroke-width': 1.5,
      },
      links,
    );
    trace(c, e, p.depth * 160, 450);
  });
  t.nodes.forEach((p) => {
    const kids = p.node.children?.length ?? 0;
    const folded = kids > 0 && c.view.folded.has(p.node);
    const color = colorOf(p);
    const e = svgEl('g', { 'data-series': p.node.name, 'data-folded': folded ? 'true' : undefined }, g);
    svgEl(
      'circle',
      {
        cx: x(p.depth),
        cy: y(p.y),
        r: kids ? 5.5 : 3.5,
        fill: folded || !kids ? color : c.theme.surface,
        stroke: color,
        'stroke-width': 2,
      },
      e,
    );
    grow(c, e, x(p.depth), y(p.y), '', p.depth * 160);
    const hidden = folded ? count(p.node) : 0;
    tips(
      c,
      e,
      p.node.name,
      kids ? [{ color, name: folded ? 'Folded' : 'Branches', value: String(folded ? hidden : kids) }] : [],
    );
    if (kids)
      clickable(e, p.node.name, () => {
        if (!c.view.folded.delete(p.node)) c.view.folded.add(p.node);
        c.hide();
        c.redraw();
      });
    if (gap < 9 && !kids) return;
    const left = p.depth === 0 || (kids > 0 && !folded);
    const room = p.depth === 0 ? rootRoom - 10 : left ? Math.max(30, (x(1) - x(0)) * 0.8) : leafRoom - 12;
    const label = `${p.node.name}${folded ? ` +${hidden}` : ''}`;
    const tx = text(c, x(p.depth) + (left ? -9 : 9), y(p.y) + 4, fit(label, room, 11, F), e, {
      anchor: left ? 'end' : 'start',
      size: 11,
      fill: folded ? c.theme.strong : c.theme.label,
      weight: folded ? 600 : undefined,
    });
    tx.setAttribute('paint-order', 'stroke');
    tx.setAttribute('stroke', c.theme.surface);
    tx.setAttribute('stroke-width', '3');
  });
}

const pairs = (root: TreeNode): string[][] => {
  const out: string[][] = [];
  walkTree(root, (n, _, parent) => out.push([parent?.name ?? '', n.name]));
  return out;
};

export const tidytree: ChartDefinition<TidyTreeSpec> = {
  draw,
  describe: (s) => `${s.root.name}: ${(s.root.children ?? []).map((k) => k.name).join(', ')}`,
  table: (s) => [['Parent', 'Name'], ...pairs(s.root)],
};
