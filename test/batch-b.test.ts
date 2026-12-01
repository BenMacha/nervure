import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { createChart as lazyChart } from '../src/lazy.ts';
import { sample } from '../src/samples.ts';
import type { ChartSpec, CircularBarSpec } from '../src/types.ts';

const at = (w = 640, h = 360) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
const draw = (spec: ChartSpec, w?: number, h?: number) => createChart(at(w, h), spec, { animation: false });
afterEach(() => {
  document.body.replaceChildren();
});

const KINDS = [
  'diverging',
  'range',
  'barcode',
  'cleveland',
  'circularbar',
  'facet',
  'bubblematrix',
  'scorecard',
  'nested',
];

describe('comparison, batch B', () => {
  for (const kind of KINDS)
    it(`${kind}: draws its sample, lazily too, and never throws on empty or odd data`, async () => {
      const c = draw(sample(kind, 4));
      expect(c.svg.querySelectorAll('[data-series]').length).toBeGreaterThan(0);
      expect(c.svg.getAttribute('aria-label')).toBeTruthy();
      expect(c.toSVG()).toContain('<svg');
      c.destroy();
      const host = at();
      (await lazyChart(host, sample(kind, 2), { animation: false })).destroy();
      const empty = { ...sample(kind, 1) } as Record<string, unknown>;
      for (const key of ['data', 'panels', 'values', 'rows', 'columns', 'categories'])
        if (key in empty) empty[key] = [];
      expect(() => draw(empty as unknown as ChartSpec, 300, 200).destroy()).not.toThrow();
      expect(() => draw(sample(kind, 3), 300, 220).destroy()).not.toThrow();
    });

  it('diverging: negative bars go left of the middle, names on the other side', () => {
    const c = draw({
      type: 'diverging',
      data: [
        { name: 'Up', value: 10 },
        { name: 'Down', value: -10 },
      ],
    });
    const [up, down] = [...c.svg.querySelectorAll('[data-series]')].map((e) => e.getAttribute('d') ?? '');
    const x = (d: string) => Number(/^M([\d.]+)/.exec(d)?.[1]);
    expect(x(down)).toBeLessThan(x(up));
    const names = [...c.svg.querySelectorAll('text')].filter((t) => t.textContent === 'Up');
    expect(names[0].getAttribute('text-anchor')).toBe('end');
  });

  it('range: a mark for the current value, and the bounds in the table', () => {
    const c = draw({ type: 'range', data: [{ name: 'A', min: 2, max: 9, value: 5 }] });
    expect(c.svg.querySelectorAll('[data-part="target"]')).toHaveLength(1);
    expect(c.toCSV()).toContain('A,2,9,5');
  });

  it('barcode: one tick for each value and the median', () => {
    const c = draw({ type: 'barcode', data: [{ name: 'A', values: [1, 2, 3, 4, NaN] }] });
    expect(c.svg.querySelector('[data-series] path')?.getAttribute('d')?.match(/M/g)).toHaveLength(4);
    expect(c.svg.querySelectorAll('[data-part="median"]')).toHaveLength(1);
  });

  it('cleveland: rows sorted from the largest, unless told otherwise', () => {
    const data = [
      { name: 'Low', value: 1, before: 3 },
      { name: 'High', value: 9 },
    ];
    expect(draw({ type: 'cleveland', data }).toCSV()).toMatch(/High.*\r\nLow/s);
    expect(draw({ type: 'cleveland', data, sort: false }).toCSV()).toMatch(/Low.*\r\nHigh/s);
  });

  it('circularbar: one bar for each value, the text in the hole', () => {
    const c = draw({ ...(sample('circularbar', 1) as CircularBarSpec), center: 'All' });
    expect(c.svg.querySelectorAll('[data-series]')).toHaveLength(12);
    expect(c.svg.textContent).toContain('All');
  });

  it('facet: a panel for each group, on the same scale, lines or bars', () => {
    const spec = sample('facet', 1);
    const c = draw(spec);
    expect(c.svg.querySelectorAll('[data-series]')).toHaveLength(4);
    const bars = draw({ ...spec, kind: 'bar', columns: 2 } as ChartSpec);
    expect(bars.svg.querySelectorAll('[data-series] path').length).toBe(4 * 12);
  });

  it('bubblematrix: circles grow with the value, nothing for a gap', () => {
    const c = draw({ type: 'bubblematrix', rows: ['A'], columns: ['x', 'y', 'z'], values: [[1, 4, null]] });
    const r = [...c.svg.querySelectorAll('circle')].map((e) => Number(e.getAttribute('r')));
    expect(r).toHaveLength(2);
    expect(r[1]).toBeCloseTo(r[0] * 2);
  });

  it('scorecard: green when it rises, red when lower is better', () => {
    const data = [{ name: 'A', value: 12, previous: 10 }];
    const fill = (s: ChartSpec) => draw(s).svg.querySelector('[data-part="delta"] path')?.getAttribute('fill');
    expect(fill({ type: 'scorecard', data })).toBe('#1f8a5b');
    expect(fill({ type: 'scorecard', data, lowerIsBetter: true })).toBe('#c8384f');
    expect(draw({ type: 'scorecard', data }).svg.getAttribute('aria-label')).toContain('+20');
  });

  it('nested: the target behind, the result in front, both ways', () => {
    for (const horizontal of [false, true]) {
      const c = draw({ type: 'nested', horizontal, data: [{ name: 'A', value: 5, target: 8 }] });
      expect(c.svg.querySelectorAll('[data-series] path')).toHaveLength(2);
      expect(c.svg.querySelector('[data-series] path')?.getAttribute('data-part')).toBe('target');
    }
  });

  it("xy stacked: 'percent' fills each category, figures stay in the tooltip", () => {
    const c = draw({
      type: 'xy',
      horizontal: true,
      stacked: 'percent',
      categories: ['a', 'b'],
      series: [
        { name: 'x', kind: 'bar', data: [1, 30] },
        { name: 'y', kind: 'bar', data: [3, 10] },
      ],
    });
    const texts = [...c.svg.querySelectorAll('text')].map((t) => t.textContent);
    expect(texts).toContain('100%');
    expect(texts).toContain('75%');
    expect(c.toCSV()).toContain('a,1,3');
  });
});
