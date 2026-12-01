import { describe, expect, it } from 'vitest';
import { sankeyLayout } from '../src/charts/flow/sankey-layout.ts';
import { forceLayout } from '../src/core/force.ts';
import { layeredLayout, tidyTree } from '../src/core/layered.ts';

describe('layouts', () => {
  it('a loop in a sankey does not hang', () => {
    expect(
      sankeyLayout(
        [
          { source: 'a', target: 'b', value: 1 },
          { source: 'b', target: 'a', value: 1 },
          { source: 'c', target: 'c', value: 1 },
        ],
        100,
      ).links,
    ).toHaveLength(1);
  });
  it('puts every node in a layer, after the ones it comes from', () => {
    const l = layeredLayout(
      ['a', 'b', 'c', 'd'],
      [
        { from: 'a', to: 'b' },
        { from: 'b', to: 'c' },
        { from: 'c', to: 'a' },
        { from: 'a', to: 'd' },
      ],
    );
    expect([...l.nodes.values()].map((n) => n.layer)).toEqual(expect.arrayContaining([0, 1, 2]));
    expect(l.nodes.get('b')!.layer).toBeGreaterThan(l.nodes.get('a')!.layer);
    expect(l.layers.flat().sort()).toEqual(['a', 'b', 'c', 'd']);
  });
  it('keeps a graph inside the drawing, the same each time', () => {
    const run = () =>
      forceLayout(
        [8, 8, 8, 8],
        [
          { a: 0, b: 1 },
          { a: 2, b: 2 },
        ],
        300,
        200,
      );
    expect(run()).toEqual(run());
    run().forEach((p) => {
      expect(p.x).toBeGreaterThanOrEqual(10);
      expect(p.x).toBeLessThanOrEqual(290);
      expect(Number.isFinite(p.y)).toBe(true);
    });
  });
  it('centres parents', () => {
    const t = tidyTree({ k: [{ k: [] }, { k: [] }] as { k: never[] }[] }, (n) => n.k as { k: never[] }[]);
    expect(t.nodes[0].at).toBe(0.5);
    expect(t.leaves).toBe(2);
  });
});
