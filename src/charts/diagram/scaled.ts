import type { Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';

/**
 * Room for a drawing that needs at least `w` × `h` pixels: in a smaller chart, it is drawn at that size
 * and scaled down as a whole, so that its texts shrink instead of running over one another.
 */
export function scaled(c: Ctx, w: number, h: number): Ctx {
  const W = Math.max(c.w, w);
  const H = Math.max(c.h, h);
  const k = Math.min(c.w / W, c.h / H);
  if (k >= 1) return c;
  const g = svgEl(
    'g',
    { 'data-part': 'scaled', transform: `translate(${(c.w - W * k) / 2} ${(c.h - H * k) / 2}) scale(${k})` },
    c.svg,
  );
  return { ...c, svg: g, w: W, h: H };
}

/** Walks a tree once, whatever the data: a node met twice (a loop) is not walked again. */
export function walkTree<T extends { children?: T[] }>(
  root: T,
  visit: (n: T, depth: number, parent?: T) => void,
): void {
  const seen = new Set<T>();
  const go = (n: T, depth: number, parent?: T) => {
    if (seen.has(n) || depth > 64) return;
    seen.add(n);
    visit(n, depth, parent);
    for (const k of n.children ?? []) go(k, depth + 1, n);
  };
  go(root, 0);
}
