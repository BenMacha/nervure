import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { load } from '../src/lazy.ts';
import { sample } from '../src/samples.ts';
import { tidy } from '../src/charts/flow/tidytree.ts';
import { rollBack } from '../src/charts/diagram/decision.ts';
import type { ChartSpec, TreeNode, WbsNode } from '../src/types.ts';

const KINDS = [
  'alluvial',
  'circlepack',
  'adjacency',
  'tidytree',
  'swimlane',
  'journey',
  'pyramid',
  'decision',
  'roadmap',
  'swot',
  'wbs',
];
const host = (w = 600, h = 340) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
const draw = (spec: ChartSpec, w?: number, h?: number) => createChart(host(w, h), spec, { animation: false });
afterEach(() => {
  document.body.replaceChildren();
});

describe('batch D', () => {
  it('draws every sample, with a text, a table and a valid SVG file', () => {
    for (const kind of KINDS) {
      const c = draw(sample(kind, 4));
      expect(c.svg.querySelectorAll('[data-part="series"] > *').length, kind).toBeGreaterThan(2);
      expect(c.svg.getAttribute('aria-label'), kind).toBeTruthy();
      expect(c.toCSV().split('\r\n').length, kind).toBeGreaterThan(2);
      const svg = c.toSVG({ background: '#fff' });
      expect(new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror'), kind).toBeNull();
    }
  });
  it('draws empty or odd data without throwing', () => {
    const empty: ChartSpec[] = [
      { type: 'alluvial', stages: [], flows: [] },
      {
        type: 'alluvial',
        stages: ['A', 'B'],
        flows: [
          { path: ['x'], value: 3 },
          { path: ['x', 'y'], value: -1 },
        ],
      },
      { type: 'circlepack', data: [] },
      {
        type: 'circlepack',
        data: [
          { name: 'a', value: 0 },
          { name: 'b', children: [] },
        ],
      },
      { type: 'adjacency', nodes: [], links: [{ source: 'a', target: 'b' }] },
      { type: 'tidytree', root: { name: 'Alone' } },
      { type: 'swimlane', lanes: [], steps: [], links: [] },
      {
        type: 'swimlane',
        lanes: ['A'],
        steps: [{ id: 'x', label: 'X', lane: 'B' }],
        links: [
          { from: 'x', to: 'x' },
          { from: 'x', to: 'nope' },
        ],
      },
      { type: 'journey', stages: [] },
      { type: 'journey', stages: [{ name: 'One', score: NaN }] },
      { type: 'pyramid', data: [] },
      { type: 'decision', root: { name: 'Only' } },
      { type: 'roadmap', periods: [], themes: [], items: [] },
      {
        type: 'roadmap',
        periods: ['Q1'],
        themes: ['A'],
        items: [{ theme: 'B', name: 'x', start: 3, end: -1 }],
        now: 9,
      },
      { type: 'swot', strengths: [], weaknesses: [], opportunities: [], threats: [] },
      { type: 'wbs', root: { name: 'Project' } },
    ];
    for (const spec of empty)
      for (const [w, h] of [
        [600, 340],
        [90, 60],
      ])
        expect(draw(spec, w, h).svg.outerHTML, spec.type).not.toMatch(/NaN|Infinity|undefined|(width|height|r)="-/);
  });
  it('a loop in the data does not hang', () => {
    const a: TreeNode & WbsNode = { name: 'A', children: [] };
    const b: TreeNode & WbsNode = { name: 'B', children: [a] };
    a.children!.push(b);
    expect(draw({ type: 'tidytree', root: a }).toCSV()).toContain('B');
    expect(draw({ type: 'wbs', root: a }).toCSV()).toContain('1,B');
    const d = { name: 'D', children: [] as unknown[] };
    d.children.push(d);
    expect(() => draw({ type: 'decision', root: d as never })).not.toThrow();
    const cycle = [
      { source: 'a', target: 'b' },
      { source: 'b', target: 'a' },
    ];
    expect(() =>
      draw({ type: 'adjacency', nodes: [{ id: 'a' }, { id: 'b' }], links: cycle, directed: true }),
    ).not.toThrow();
    expect(() =>
      draw({
        type: 'swimlane',
        lanes: ['L'],
        steps: [
          { id: 'a', label: 'a', lane: 'L' },
          { id: 'b', label: 'b', lane: 'L' },
        ],
        links: cycle.map((l) => ({ from: l.source, to: l.target })),
      }),
    ).not.toThrow();
  });
  it('alluvial: every column holds the same total', () => {
    const c = draw(sample('alluvial', 2));
    const sums = [0, 1, 2].map((k) =>
      [...c.svg.querySelectorAll(`[data-stage="${k}"]`)].reduce((t, e) => t + Number(e.getAttribute('height')), 0),
    );
    expect(Math.abs(sums[0] - sums[2])).toBeLessThan(sums[0] * 0.1);
  });
  it('circlepack: a click zooms into a group and back', () => {
    const c = draw(sample('circlepack', 1));
    const group = c.svg.querySelector('[data-depth="1"]')!;
    const r = Number(group.getAttribute('r'));
    group.dispatchEvent(new MouseEvent('click'));
    const zoomed = c.svg.querySelector(`[data-depth="1"][data-series="${group.getAttribute('data-series')}"]`)!;
    expect(Number(zoomed.getAttribute('r'))).toBeGreaterThan(r);
    zoomed.dispatchEvent(new MouseEvent('click'));
    expect(Number(c.svg.querySelector('[data-depth="1"]')!.getAttribute('r'))).toBeCloseTo(r, 3);
  });
  it('adjacency: an undirected link fills both cells', () => {
    const c = draw({
      type: 'adjacency',
      nodes: [{ id: 'a' }, { id: 'b' }],
      links: [{ source: 'a', target: 'b', value: 2 }],
    });
    expect(c.svg.querySelectorAll('[data-source]').length).toBe(2);
  });
  it('tidytree: packs branches closer than one row per leaf, and folds on click', () => {
    const leaf = (name: string): TreeNode => ({ name });
    const root: TreeNode = {
      name: 'r',
      children: [
        { name: 'a', children: [leaf('a1'), leaf('a2'), leaf('a3')] },
        { name: 'b', children: [{ name: 'b1', children: [leaf('x'), leaf('y'), leaf('z')] }] },
      ],
    };
    const t = tidy(root, (n) => n.children ?? []);
    const rows = Math.max(...t.nodes.map((p) => p.y)) + 1;
    expect(rows).toBeLessThanOrEqual(6);
    const ys = t.nodes.filter((p) => p.depth === 2).map((p) => p.y);
    expect(new Set(ys).size).toBe(ys.length);
    const c = draw({ type: 'tidytree', root, open: 1 });
    expect(c.svg.querySelectorAll('[data-folded="true"]').length).toBe(2);
    c.svg.querySelector('[data-folded="true"]')!.dispatchEvent(new MouseEvent('click'));
    expect(c.svg.querySelectorAll('[data-folded="true"]').length).toBe(1);
  });
  it('decision: rolls the expected values back and picks the best branch', () => {
    const t = rollBack({
      name: 'go?',
      children: [
        {
          name: 'yes',
          cost: 10,
          children: [
            { name: 'win', probability: 0.5, value: 100 },
            { name: 'lose', probability: 0.5, value: 0 },
          ],
        },
        { name: 'no', value: 30 },
      ],
    });
    expect(t.nodes[0].value).toBe(40);
    expect(t.nodes[0].best?.node.name).toBe('yes');
    expect(t.nodes[1].kind).toBe('chance');
  });
  it('roadmap: overlapping bars of a theme get their own line, and today is marked', () => {
    const c = draw(sample('roadmap', 1));
    expect(c.svg.querySelector('[data-part="now"]')).not.toBeNull();
    expect(c.svg.querySelectorAll('[data-status]').length).toBe(10);
  });
  it('wbs: numbers the parts', () => {
    const codes = [...draw(sample('wbs', 1)).svg.querySelectorAll('[data-code]')].map((e) =>
      e.getAttribute('data-code'),
    );
    expect(codes).toEqual(expect.arrayContaining(['', '1', '1.1', '2.2.1', '4.2']));
  });
  it('swot: counts what does not fit', () => {
    const c = draw(
      { ...(sample('swot') as object), strengths: Array.from({ length: 30 }, (_, i) => `Item ${i}`) } as ChartSpec,
      400,
      260,
    );
    expect(c.svg.textContent).toMatch(/\+\d+/);
  });
  it('the lazy entry fetches each kind', async () => {
    await load(...KINDS);
  });
});
