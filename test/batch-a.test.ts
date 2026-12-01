import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { sample } from '../src/samples.ts';
import type { ChartSpec } from '../src/types.ts';
import { fitLine, isolines, normalQuantile, quantile } from '../src/charts/distribution/math.ts';
import { stacks } from '../src/charts/distribution/wilkinson.ts';

const KINDS = ['density', 'ecdf', 'qq', 'raincloud', 'wilkinson', 'strip', 'contour', 'regression', 'fan', 'bubble'];

const at = (w: number, h: number) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});
const clean = (svg: string) => {
  expect(svg).not.toMatch(/NaN|Infinity|undefined/);
  expect(svg).not.toMatch(/(width|height|r|rx|ry)="-/);
};

describe('batch A charts', () => {
  for (const kind of KINDS)
    it(`${kind}: draws, shows a tooltip and gives a table`, () => {
      const host = at(640, 360);
      const c = createChart(host, sample(kind, 4), { animation: false });
      clean(c.svg.outerHTML);
      expect(c.svg.querySelectorAll('[data-part="series"] *').length).toBeGreaterThan(2);
      const target =
        c.svg.querySelector('[data-part="guide"] rect') ??
        [...c.svg.querySelectorAll('[data-part="series"] circle, [data-part="series"] path')].at(-1)!;
      target.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 320, clientY: 150 }));
      const tip = host.querySelector<HTMLElement>('.nervure-tooltip')!;
      expect(tip.style.opacity).toBe('1');
      expect(tip.textContent).not.toBe('');
      expect(c.toCSV().split('\r\n').length).toBeGreaterThan(2);
      expect(c.svg.getAttribute('aria-label')).toBeTruthy();
      clean(c.toSVG());
      c.destroy();
    });

  for (const kind of KINDS)
    it(`${kind}: tiny and in the dark`, () => {
      for (const [w, h] of [
        [300, 200],
        [90, 60],
      ]) {
        const c = createChart(at(w, h), sample(kind, 2), { animation: false, theme: 'dark' });
        clean(c.svg.outerHTML);
        c.destroy();
      }
    });

  const odd: Record<string, ChartSpec[]> = {
    density: [
      { type: 'density', data: [] },
      { type: 'density', data: [{ name: 'a', values: [] }] },
      { type: 'density', data: [{ name: 'a', values: [5] }], rug: true },
      { type: 'density', data: [{ name: 'a', values: [3, 3, 3, NaN] }] },
    ],
    ecdf: [
      { type: 'ecdf', data: [] },
      { type: 'ecdf', data: [{ name: 'a', values: [2] }] },
      { type: 'ecdf', data: [{ name: 'a', values: [1, 1, 1] }] },
    ],
    qq: [
      { type: 'qq', data: [] },
      { type: 'qq', data: [{ name: 'a', values: [4] }] },
      { type: 'qq', data: [{ name: 'a', values: [7, 7, 7] }] },
    ],
    raincloud: [
      { type: 'raincloud', data: [] },
      { type: 'raincloud', data: [{ name: 'a', values: [1] }] },
      {
        type: 'raincloud',
        data: [
          { name: 'a', values: [2, 2, 2] },
          { name: 'b', values: [] },
        ],
      },
    ],
    wilkinson: [
      { type: 'wilkinson', values: [] },
      { type: 'wilkinson', values: [5] },
      { type: 'wilkinson', values: [5, 5, 5, NaN] },
    ],
    strip: [
      { type: 'strip', data: [] },
      { type: 'strip', data: [{ name: 'a', values: [9] }] },
    ],
    contour: [
      { type: 'contour', data: [] },
      { type: 'contour', data: [{ x: 1, y: 1 }] },
      {
        type: 'contour',
        data: [
          { x: 1, y: 1 },
          { x: 1, y: 1 },
          { x: NaN, y: 2 },
        ],
      },
    ],
    regression: [
      { type: 'regression', data: [] },
      { type: 'regression', data: [{ x: 1, y: 2 }] },
      {
        type: 'regression',
        data: [
          { x: 3, y: 1 },
          { x: 3, y: 5 },
        ],
      },
      {
        type: 'regression',
        degree: 2,
        data: [
          { x: 1, y: 1 },
          { x: 2, y: 2 },
        ],
      },
    ],
    fan: [
      { type: 'fan', history: [], forecast: [] },
      { type: 'fan', history: [5], forecast: [] },
      { type: 'fan', history: [], forecast: [{ value: 3, ranges: [[2, 4]] }] },
      { type: 'fan', history: [1, NaN, 3], forecast: [{ value: 3, ranges: [] }] },
    ],
  };
  for (const [kind, specs] of Object.entries(odd))
    it(`${kind}: never throws on empty or odd data`, () => {
      for (const spec of specs)
        for (const [w, h] of [
          [640, 360],
          [90, 60],
        ]) {
          const c = createChart(at(w, h), spec, { animation: false });
          clean(c.svg.outerHTML);
          expect(() => c.toCSV()).not.toThrow();
          c.destroy();
        }
    });

  it('animates on entry', () => {
    for (const kind of KINDS) {
      const c = createChart(at(640, 360), sample(kind, 1));
      expect(c.svg.querySelector('[data-part="series"]')).toBeTruthy();
      c.destroy();
    }
  });

  it('switches a group off from the legend', () => {
    const host = at(640, 360);
    const c = createChart(host, sample('density', 1), { animation: false });
    const before = c.svg.querySelectorAll('[data-series]').length;
    c.svg.querySelector<SVGElement>('[data-part="legend-item"]')!.dispatchEvent(new Event('click'));
    expect(c.svg.querySelectorAll('[data-part="series"] [data-series]').length).toBeLessThan(before);
    c.destroy();
  });
});

describe('batch A statistics', () => {
  it('inverts the normal distribution', () => {
    expect(normalQuantile(0.5)).toBeCloseTo(0, 6);
    expect(normalQuantile(0.975)).toBeCloseTo(1.959964, 5);
    expect(normalQuantile(0.01)).toBeCloseTo(-2.326348, 5);
  });
  it('reads quantiles', () => {
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(quantile([], 0.5)).toBe(0);
  });
  it('fits a line and a parabola', () => {
    const line = fitLine([0, 1, 2, 3].map((x) => ({ x, y: 2 + 3 * x })))!;
    expect(line.coef[0]).toBeCloseTo(2);
    expect(line.coef[1]).toBeCloseTo(3);
    expect(line.r2).toBeCloseTo(1);
    const curve = fitLine(
      [-2, -1, 0, 1, 2, 3].map((x) => ({ x: x + 2000, y: 1 + x * x })),
      2,
    )!;
    expect(curve.predict(2004)).toBeCloseTo(17, 5);
    expect(fitLine([{ x: 1, y: 1 }])).toBeNull();
    expect(
      fitLine([
        { x: 1, y: 1 },
        { x: 1, y: 2 },
      ]),
    ).toBeNull();
  });
  it('finds the line around a peak', () => {
    const g = [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ];
    expect(isolines(g, 0.5)).toHaveLength(4);
  });
  it('stacks every value once', () => {
    const s = stacks([1, 1.1, 1.2, 3, 5, 5], 1);
    expect(s.reduce((t, k) => t + k.values.length, 0)).toBe(6);
    expect(s.map((k) => k.values.length)).toEqual([3, 1, 2]);
  });
});
