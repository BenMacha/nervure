export interface Link {
  source: string;
  target: string;
  value: number;
}
export interface SankeyNode {
  name: string;
  layer: number;
  value: number;
  y: number;
  h: number;
}
export interface SankeyLinkPlaced extends Link {
  y0: number;
  y1: number;
  h: number;
}

/** Columns from the sources to the ends. A link that closes a loop is left out. */
function layersOf(links: Link[]): { layer: Map<string, number>; kept: Link[] } {
  const next = new Map<string, string[]>();
  const kept: Link[] = [];
  const reaches = (from: string, to: string, seen = new Set<string>()): boolean =>
    from === to || (!seen.has(from) && (seen.add(from), (next.get(from) ?? []).some((n) => reaches(n, to, seen))));
  for (const l of links) {
    if (!(l.value > 0) || reaches(l.target, l.source)) continue;
    next.set(l.source, [...(next.get(l.source) ?? []), l.target]);
    kept.push(l);
  }
  const layer = new Map<string, number>();
  const place = (name: string, at: number): void => {
    if ((layer.get(name) ?? -1) >= at) return;
    layer.set(name, at);
    (next.get(name) ?? []).forEach((n) => {
      place(n, at + 1);
    });
  };
  const targets = new Set(kept.map((l) => l.target));
  kept
    .filter((l) => !targets.has(l.source))
    .forEach((l) => {
      place(l.source, 0);
    });
  return { layer, kept };
}

/** Places nodes and links in a column height of `height` pixels. */
export function sankeyLayout(
  links: Link[],
  height: number,
  gap = 12,
): { nodes: SankeyNode[]; links: SankeyLinkPlaced[]; layers: number } {
  const { layer, kept } = layersOf(links);
  const sum = (name: string, side: 'source' | 'target') =>
    kept.reduce((t, l) => (l[side] === name ? t + l.value : t), 0);
  const nodes = [...layer].map(([name, at]): SankeyNode => ({
    name,
    layer: at,
    value: Math.max(sum(name, 'source'), sum(name, 'target')),
    y: 0,
    h: 0,
  }));
  const layers = 1 + Math.max(0, ...nodes.map((n) => n.layer));
  const columns = Array.from({ length: layers }, (_, i) => nodes.filter((n) => n.layer === i));
  const k = Math.max(
    0,
    Math.min(
      ...columns
        .filter((x) => x.length)
        .map((x) => (height - gap * (x.length - 1)) / x.reduce((t, n) => t + n.value, 0)),
    ),
  );
  const stack = (column: SankeyNode[]): void => {
    let y = (height - column.reduce((t, n) => t + n.h + gap, -gap)) / 2;
    for (const n of column) {
      n.y = y;
      y += n.h + gap;
    }
  };
  nodes.forEach((n) => {
    n.h = Math.max(1, n.value * k);
  });
  columns.forEach(stack);
  // A node goes near the middle of what it is linked to: fewer ribbons cross.
  const byName = new Map(nodes.map((n) => [n.name, n]));
  const centre = (n: SankeyNode, side: 'source' | 'target'): number => {
    const mine = kept.filter((l) => l[side === 'source' ? 'target' : 'source'] === n.name);
    const weight = mine.reduce((t, l) => t + l.value, 0);
    return weight
      ? mine.reduce((t, l) => {
          const o = byName.get(l[side]);
          return t + (o ? o.y + o.h / 2 : 0) * l.value;
        }, 0) / weight
      : n.y + n.h / 2;
  };
  for (let pass = 0; pass < 4; pass++)
    (pass % 2 ? [...columns].reverse() : columns).forEach((column) => {
      const at = new Map(column.map((n) => [n, centre(n, pass % 2 ? 'target' : 'source')]));
      column.sort((a, b) => (at.get(a) ?? 0) - (at.get(b) ?? 0));
      stack(column);
    });
  const out = new Map<string, number>();
  const into = new Map<string, number>();
  const take = (used: Map<string, number>, name: string, h: number): number => {
    const y = (byName.get(name)?.y ?? 0) + (used.get(name) ?? 0);
    used.set(name, (used.get(name) ?? 0) + h);
    return y;
  };
  const y = (name: string) => byName.get(name)?.y ?? 0;
  const placed = [...kept]
    .sort((a, b) => y(a.source) - y(b.source) || y(a.target) - y(b.target))
    .map((l) => ({ ...l, h: Math.max(1, l.value * k), y0: take(out, l.source, l.value * k), y1: 0 }));
  [...placed]
    .sort((a, b) => y(a.target) - y(b.target) || a.y0 - b.y0)
    .forEach((l) => {
      l.y1 = take(into, l.target, l.value * k);
    });
  return { nodes, links: placed, layers };
}
