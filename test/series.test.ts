import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { shapePath } from '../src/core/marker.ts';
import type { ChartSpec, PointShape, RenderOptions, XYSpec } from '../src/types.ts';

const host = (w = 640, h = 320) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
const make = (spec: ChartSpec, o: RenderOptions = {}, w = 640, h = 320) => {
  const d = host(w, h);
  return { d, c: createChart(d, spec, { animation: false, ...o }) };
};
const press = (svg: SVGSVGElement, key: string) =>
  svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
const live = (d: HTMLElement) => d.querySelector('[aria-live]')!.textContent;
const barsOf = (svg: SVGSVGElement, name: string) => [
  ...svg.querySelectorAll<SVGPathElement>(`[data-part="series"] path[data-series="${name}"]`),
];
/** First two numbers of a path: where a square bar starts. */
const start = (p: SVGPathElement) => (/^M(-?[\d.]+) (-?[\d.]+)/.exec(p.getAttribute('d')!) ?? []).slice(1).map(Number);
afterEach(() => {
  document.body.replaceChildren();
});

const groups = (o: Partial<XYSpec> = {}): XYSpec => ({
  type: 'xy',
  categories: ['Q1', 'Q2'],
  legend: true,
  stacked: true,
  radius: 0,
  series: [
    { name: 'Coffee shop', kind: 'bar', stack: 'Shop', data: [1, 2] },
    { name: 'Tea shop', kind: 'bar', stack: 'Shop', data: [1, 4] },
    { name: 'Coffee web', kind: 'bar', stack: 'Web', data: [3, 1] },
    { name: 'Tea web', kind: 'bar', stack: 'Web', data: [1, 1] },
  ],
  ...o,
});

describe('stack groups', () => {
  it('piles the bars of a stack and puts the stacks side by side', () => {
    const { c } = make(groups());
    const [shopA, shopB, webA, webB] = ['Coffee shop', 'Tea shop', 'Coffee web', 'Tea web'].map(
      (n) => barsOf(c.svg, n)[0],
    );
    expect(start(shopA)[0]).toBe(start(shopB)[0]);
    expect(start(webA)[0]).toBe(start(webB)[0]);
    expect(start(webA)[0]).toBeGreaterThan(start(shopA)[0]);
    // the two stacks stand apart by about 7 % of the category
    const band = (640 - 40) / 2;
    const end = Number(/H(-?[\d.]+)/.exec(shopA.getAttribute('d')!)![1]);
    expect(start(webA)[0] - end).toBeGreaterThan(band * 0.04);
    expect(start(webA)[0] - end).toBeLessThan(band * 0.1);
    // the second bar of a stack starts where the first one ends
    expect(start(shopB)[1]).toBeLessThan(start(shopA)[1]);
    expect(c.svg.querySelectorAll('[data-part="legend-item"]')).toHaveLength(4);
  });
  it('keeps one pile without a stack name, as before', () => {
    const { c } = make({ ...groups(), series: groups().series.map((x) => ({ ...x, stack: undefined })) });
    const xs = new Set(
      [...c.svg.querySelectorAll<SVGPathElement>('[data-part="series"] path')].map((p) => start(p)[0]),
    );
    expect(xs.size).toBe(2);
  });
  it('ignores stacks when the bars are not stacked', () => {
    const { c } = make(groups({ stacked: false }));
    const xs = new Set(['Coffee shop', 'Tea shop', 'Coffee web', 'Tea web'].map((n) => start(barsOf(c.svg, n)[0])[0]));
    expect(xs.size).toBe(4);
  });
  it('writes one total by stack on horizontal charts, and in the tooltip', () => {
    const { d, c } = make(groups({ horizontal: true, totals: true }));
    const texts = [...c.svg.querySelectorAll('[data-part="series"] text[font-weight="600"]')].map((t) => t.textContent);
    expect(texts).toEqual(['2', '4', '6', '2']);
    c.svg.focus();
    press(c.svg, 'ArrowRight');
    expect(live(d)).toBe('Coffee shop (Shop), Q1: 1');
    const rows = d.querySelector('.nervure-tooltip')!.textContent;
    expect(rows).toContain('Total Shop');
    expect(rows).toContain('Total Web');
  });
  it('fills 100 % by stack with `percent`', () => {
    const { d, c } = make(groups({ stacked: 'percent' }), { locale: 'en-GB' });
    c.svg.focus();
    press(c.svg, 'ArrowRight');
    expect(live(d)).toMatch(/^Coffee shop \(Shop\), Q1: 50/);
    press(c.svg, 'ArrowDown');
    press(c.svg, 'ArrowDown');
    expect(live(d)).toMatch(/^Coffee web \(Web\), Q1: 75/);
  });
  it('exports every series in CSV and Markdown', () => {
    const { c } = make(groups());
    expect(c.toCSV().split('\r\n')[0]).toBe(',Coffee shop,Tea shop,Coffee web,Tea web');
    expect(c.toMarkdown()).toContain('Tea web');
  });
  it('takes the stacks out of the scale when a series is hidden', () => {
    const { c } = make(groups());
    c.svg.querySelector('[data-part="legend-item"][data-series="Coffee web"]')!.dispatchEvent(new MouseEvent('click'));
    expect(barsOf(c.svg, 'Coffee web')).toHaveLength(0);
    expect(barsOf(c.svg, 'Tea web')).toHaveLength(2);
  });
});

describe('computed colours', () => {
  const signed: XYSpec = {
    type: 'xy',
    legend: true,
    categories: ['a', 'b', 'c'],
    series: [{ name: 'Result', kind: 'bar', data: [3, -2, 5], color: (v) => (v < 0 ? '#dc2626' : '#16a34a') }],
  };
  it('colours each bar from its value, and the legend from the first one', () => {
    const { c } = make(signed);
    expect(barsOf(c.svg, 'Result').map((p) => p.getAttribute('fill'))).toEqual(['#16a34a', '#dc2626', '#16a34a']);
    expect(c.svg.querySelector('[data-part="legend-item"] rect + rect')!.getAttribute('fill')).toBe('#16a34a');
    expect(c.toSVG()).toContain('#dc2626');
  });
  it('gives the index of the data and the category, even zoomed or thinned', () => {
    const seen: [number, number, string][] = [];
    const n = 400;
    make(
      {
        type: 'xy',
        thin: 40,
        categories: Array.from({ length: n }, (_, i) => `c${i}`),
        series: [
          {
            name: 's',
            data: Array.from({ length: n }, (_, i) => i),
            colors: (v, i, k) => {
              seen.push([v, i, k]);
              return '#123456';
            },
          },
        ],
      },
      {},
    );
    expect(seen).toHaveLength(n);
    expect(seen.every(([v, i, k]) => v === i && k === `c${i}`)).toBe(true);
  });
  it('lets a list of colours win over the function, and colours line points', () => {
    const { c } = make({
      type: 'xy',
      categories: ['a', 'b', 'c'],
      series: [
        { name: 'l', data: [1, -1, 2], color: (v) => (v < 0 ? 'red' : 'blue'), colors: [undefined, undefined, 'gold'] },
      ],
    });
    const dots = [...c.svg.querySelectorAll('[data-part="series"] circle')].map((e) => e.getAttribute('fill'));
    expect(dots).toEqual(['blue', 'red', 'gold']);
    expect(c.svg.querySelector('[data-part="series"] path')!.getAttribute('stroke')).toBe('blue');
  });
  it('colours pie slices and scatter points', () => {
    const pie = make({
      type: 'pie',
      color: (v) => (v > 2 ? 'navy' : 'pink'),
      data: [
        { name: 'A', value: 3 },
        { name: 'B', value: 1 },
        { name: 'C', value: 1, color: 'gold' },
      ],
    }).c;
    expect(
      [...pie.svg.querySelectorAll('[data-part="series"] path[data-series]')].map((p) => p.getAttribute('fill')),
    ).toEqual(['navy', 'pink', 'gold']);
    const scatter = make({
      type: 'scatter',
      color: (y, _i, label) => (label === 'p1' ? 'teal' : y < 0 ? 'red' : 'blue'),
      data: [
        { x: 1, y: -1, label: 'p0' },
        { x: 2, y: 2, label: 'p1' },
        { x: 3, y: 3, label: 'p2', color: 'gold' },
      ],
    }).c;
    expect(
      [...scatter.svg.querySelectorAll('[data-part="series"] circle')].map((p) => p.getAttribute('fill')).sort(),
    ).toEqual(['gold', 'red', 'teal']);
  });
});

describe('point styles', () => {
  const shapes: PointShape[] = ['circle', 'square', 'triangle', 'diamond', 'cross', 'star', 'rect-rot'];
  it('draws every shape without NaN', () => {
    for (const s of shapes.slice(1)) expect(shapePath(s, 10, 10, 4)).toMatch(/^M[\d. L]+Z$/);
  });
  it('draws line points as shapes, in the legend too, and keeps them readable', () => {
    const { d, c } = make({
      type: 'xy',
      legend: true,
      categories: ['a', 'b', 'c'],
      series: [
        { name: 'Sq', data: [1, 2, 3], dots: { shape: 'square', size: 6 } },
        { name: 'Ci', data: [3, 2, 1] },
      ],
    });
    const series = c.svg.querySelector('[data-part="series"]')!;
    expect(series.querySelectorAll('circle')).toHaveLength(3);
    // two lines and three squares
    expect(series.querySelectorAll('path')).toHaveLength(5);
    const legend = c.svg.querySelectorAll('[data-part="legend-item"]');
    expect(legend[0].querySelector('path')).not.toBeNull();
    expect(legend[1].querySelectorAll('rect')).toHaveLength(2);
    c.svg.focus();
    press(c.svg, 'ArrowRight');
    expect(live(d)).toBe('Sq, a: 1');
  });
  it('drops the points of dashed lines and dashed segments, and shapes the others', () => {
    const dashed = make({
      type: 'xy',
      categories: ['a', 'b'],
      series: [{ name: 'd', data: [1, 2], dashed: true, dots: { shape: 'cross' } }],
    }).c;
    expect(dashed.svg.querySelectorAll('[data-part="series"] path')).toHaveLength(1);
    const { c } = make({
      type: 'xy',
      categories: ['a', 'b', 'c', 'd'],
      series: [{ name: 's', data: [1, 2, 3, 4], dots: { shape: 'square' }, segments: [{ from: 2, dashed: true }] }],
    });
    const filled = [...c.svg.querySelectorAll('[data-part="series"] path')].filter(
      (p) => p.getAttribute('fill') !== 'none',
    );
    expect(filled).toHaveLength(2);
    expect(c.svg.querySelectorAll('[data-part="series"] circle')).toHaveLength(0);
  });
  it('draws scatter and radar points as shapes', () => {
    const sc = make({
      type: 'scatter',
      legend: true,
      shape: 'triangle',
      data: [
        { x: 1, y: 1, label: 'a', group: 'A' },
        { x: 2, y: 2, label: 'b', group: 'B', shape: 'star' },
      ],
    });
    expect(sc.c.svg.querySelectorAll('[data-part="series"] path')).toHaveLength(2);
    expect(sc.c.svg.querySelectorAll('[data-part="legend-item"] path')).toHaveLength(2);
    sc.c.svg.focus();
    press(sc.c.svg, 'ArrowRight');
    expect(live(sc.d)).toMatch(/^A, a/);
    const radar = make({
      type: 'radar',
      indicators: [{ name: 'x' }, { name: 'y' }, { name: 'z' }],
      series: [
        { name: 'one', values: [1, 2, 3], dots: { shape: 'diamond' } },
        { name: 'two', values: [3, 2, 1], dots: true },
      ],
    }).c;
    expect(radar.svg.querySelectorAll('[data-part="series"] g[data-series="one"] path')).toHaveLength(3);
    expect(radar.svg.querySelectorAll('[data-part="series"] g[data-series="two"] circle')).toHaveLength(3);
  });
});

describe('bar shape', () => {
  const one = (o: Partial<XYSpec>): XYSpec => ({
    type: 'xy',
    categories: ['a', 'b'],
    series: [{ name: 'b', kind: 'bar', data: [2, 3] }],
    ...o,
  });
  const width = (p: SVGPathElement) => {
    const d = p.getAttribute('d')!;
    const [x0] = start(p);
    return Number(/H(-?[\d.]+)/.exec(d)![1]) - x0;
  };
  it('squares the corners with `radius: 0`', () => {
    const { c } = make(one({ radius: 0 }));
    expect(barsOf(c.svg, 'b')[0].getAttribute('d')).toMatch(/A0 0/);
    expect(
      make(one({ radius: 10 }))
        .c.svg.querySelector('path[data-series="b"]')!
        .getAttribute('d'),
    ).toMatch(/A10 10/);
  });
  it('sets the share of the category with `barWidth`', () => {
    const wide = width(barsOf(make(one({ radius: 0, barWidth: 1 })).c.svg, 'b')[0]);
    const thin = width(barsOf(make(one({ radius: 0, barWidth: 0.5 })).c.svg, 'b')[0]);
    expect(wide / thin).toBeCloseTo(2, 1);
  });
});

it('draws every new option at 640, 300 and 90 px with finite numbers', () => {
  const specs: ChartSpec[] = [
    groups(),
    groups({ horizontal: true, totals: true, stacked: 'percent' }),
    groups({ barWidth: 1.5, radius: -3 }),
    {
      type: 'xy',
      categories: ['a', 'b', 'c'],
      series: [
        { name: 'r', kind: 'bar', data: [1, null, -2], color: (v) => (v < 0 ? 'red' : 'green') },
        { name: 'l', data: [1, 2, null], dots: { shape: 'star', size: Number.NaN } },
      ],
    },
    { type: 'scatter', shape: 'cross', data: [{ x: 1, y: 1, label: 'a' }] },
    {
      type: 'radar',
      indicators: [{ name: 'x' }, { name: 'y' }, { name: 'z' }],
      series: [{ name: 's', values: [1, 2, 3], dots: { shape: 'rect-rot' } }],
    },
  ];
  for (const spec of specs)
    for (const [w, h] of [
      [640, 360],
      [300, 220],
      [90, 60],
    ]) {
      const { c } = make(spec, {}, w, h);
      expect(c.svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
      expect(c.svg.outerHTML).not.toMatch(/(width|height|r|rx|ry)="-/);
      c.destroy();
    }
});
