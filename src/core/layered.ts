export interface LayeredNode {
  id: string;
  layer: number;
  order: number;
}
export interface LayeredEdge {
  from: string;
  to: string;
}

/** Puts the nodes of a directed graph in layers, sources first, and orders each one so that few edges cross. */
export function layeredLayout(
  ids: string[],
  edges: LayeredEdge[],
): { nodes: Map<string, LayeredNode>; layers: string[][] } {
  const known = new Set(ids);
  const next = new Map<string, string[]>();
  const before = new Map<string, string[]>();
  const link = (m: Map<string, string[]>, a: string, b: string) => m.set(a, [...(m.get(a) ?? []), b]);
  // Edges that go back to where a path comes from do not decide the layers.
  const state = new Map<string, 'open' | 'done'>();
  const forward: LayeredEdge[] = [];
  const out = (id: string) => edges.filter((e) => e.from === id && known.has(e.to));
  const visit = (id: string): void => {
    state.set(id, 'open');
    for (const e of out(id)) {
      if (state.get(e.to) === 'open') continue;
      forward.push(e);
      if (!state.has(e.to)) visit(e.to);
    }
    state.set(id, 'done');
  };
  const hasInput = new Set(edges.map((e) => e.to));
  [...ids.filter((id) => !hasInput.has(id)), ...ids].forEach((id) => {
    if (!state.has(id)) visit(id);
  });
  forward.forEach((e) => {
    link(next, e.from, e.to);
    link(before, e.to, e.from);
  });
  const layer = new Map<string, number>();
  const depth = (id: string): number => {
    const d = layer.get(id);
    if (d !== undefined) return d;
    const v = Math.max(-1, ...(before.get(id) ?? []).map(depth)) + 1;
    layer.set(id, v);
    return v;
  };
  ids.forEach(depth);
  const layers: string[][] = [];
  ids.forEach((id) => {
    (layers[layer.get(id) ?? 0] ??= []).push(id);
  });
  const place = (id: string) => {
    const l = layers[layer.get(id) ?? 0];
    return (l.indexOf(id) + 0.5) / l.length;
  };
  for (let pass = 0; pass < 6; pass++) {
    const links = pass % 2 ? next : before;
    (pass % 2 ? [...layers].reverse() : layers).forEach((l) => {
      const at = new Map(
        l.map((id) => {
          const near = links.get(id) ?? [];
          return [id, near.length ? near.reduce((t, x) => t + place(x), 0) / near.length : place(id)];
        }),
      );
      l.sort((a, b) => (at.get(a) ?? 0) - (at.get(b) ?? 0));
    });
  }
  return { layers, nodes: new Map(layers.flatMap((l, k) => l.map((id, i) => [id, { id, layer: k, order: i }]))) };
}

/** Positions of a tree: leaves one after the other, parents above the middle of their children. */
export interface Tidy<T> {
  node: T;
  depth: number;
  at: number;
  parent?: Tidy<T>;
}
export function tidyTree<T>(root: T, children: (n: T) => T[]): { nodes: Tidy<T>[]; leaves: number; depth: number } {
  const nodes: Tidy<T>[] = [];
  let leaves = 0;
  let deepest = 0;
  const walk = (node: T, depth: number, parent?: Tidy<T>): Tidy<T> => {
    const me: Tidy<T> = { node, depth, at: 0, parent };
    nodes.push(me);
    deepest = Math.max(deepest, depth);
    const kids = children(node).map((k) => walk(k, depth + 1, me));
    me.at = kids.length ? (kids[0].at + kids[kids.length - 1].at) / 2 : leaves++;
    return me;
  };
  walk(root, 0);
  return { nodes, leaves, depth: deepest };
}
