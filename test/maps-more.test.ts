import { afterEach, describe, expect, it } from 'vitest';
import { perDot, dotsIn } from '../src/charts/map/dotdensity.ts';
import { gather } from '../src/charts/map/pinmap.ts';
import { createChart } from '../src/index.ts';
import { createChart as lazyChart } from '../src/lazy.ts';
import { sample } from '../src/samples.ts';
import type { ChartSpec, FeatureCollection, GeoFeature } from '../src/types.ts';

const host = (w = 640, h = 360) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
const make = (spec: ChartSpec, w?: number, h?: number) => createChart(host(w, h), spec, { animation: false });
afterEach(() => {
  document.body.replaceChildren();
});
const square = (id: string, x: number): GeoFeature => ({
  type: 'Feature',
  id,
  properties: { name: `Place ${id}` },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [x, 0],
        [x + 10, 0],
        [x + 10, 10],
        [x, 10],
        [x, 0],
      ],
    ],
  },
});
const geo: FeatureCollection = { type: 'FeatureCollection', features: [square('a', 0), square('b', 20)] };
const empty: FeatureCollection = { type: 'FeatureCollection', features: [] };
const kinds = ['choropleth', 'flowmap', 'spikemap', 'dotdensity', 'hexbinmap', 'pinmap', 'piemap'];

describe('more maps', () => {
  it('draw nothing false with empty or odd data', () => {
    const odd: ChartSpec[] = [
      { type: 'flowmap', places: [], flows: [] },
      {
        type: 'flowmap',
        geo: empty,
        places: [{ label: 'A', lon: 1, lat: 1 }],
        flows: [{ from: 'A', to: 'B', value: 3 }],
      },
      {
        type: 'flowmap',
        places: [
          { label: 'A', lon: 1, lat: 1 },
          { label: 'B', lon: 1, lat: 1 },
        ],
        flows: [{ from: 'A', to: 'B', value: -1 }],
      },
      { type: 'spikemap', geo, values: { a: 0, b: null } },
      { type: 'spikemap', points: [{ label: 'x', lon: NaN, lat: 0, value: 5 }] },
      { type: 'dotdensity', geo: empty, series: [] },
      { type: 'dotdensity', geo, series: [{ name: 'S', values: { a: -4, b: 0 } }], per: 0 },
      { type: 'hexbinmap', points: [] },
      { type: 'hexbinmap', geo, points: [{ lon: 5, lat: 5, value: -3 }], legend: true },
      { type: 'pinmap', points: [] },
      { type: 'pinmap', geo, points: [{ label: 'p', lon: 5, lat: Infinity }], zoom: true },
      { type: 'piemap', names: [], places: [] },
      { type: 'piemap', geo, names: ['a'], places: [{ label: 'p', lon: 5, lat: 5, values: [null] }] },
    ];
    for (const spec of odd)
      for (const [w, h] of [
        [640, 360],
        [40, 30],
      ]) {
        const c = make(spec, w, h);
        expect(c.svg.outerHTML, spec.type).not.toMatch(/NaN|Infinity|undefined/);
        expect(c.svg.outerHTML).not.toMatch(/(width|height|r|rx)="-/);
        expect(c.toCSV()).not.toMatch(/NaN|undefined/);
      }
  });
  it('draw their samples, with Palestine and no other name for it', () => {
    for (const k of kinds) {
      const c = make(sample(k, 4));
      expect(c.svg.querySelector('[data-part="map"]'), k).toBeTruthy();
      expect(c.svg.textContent + c.toCSV()).not.toMatch(/isra[eë]l/i);
    }
    expect(make(sample('choropleth')).svg.querySelectorAll('[data-part="series"] path')).toHaveLength(24);
  });
  it('draws a flow for each pair of known places, with its arrow', () => {
    const c = make({
      type: 'flowmap',
      places: [
        { label: 'Tunis', lon: 10.2, lat: 36.8 },
        { label: 'Paris', lon: 2.35, lat: 48.86 },
        { id: 'gz', label: 'Gaza', lon: 34.45, lat: 31.5 },
      ],
      flows: [
        { from: 'Tunis', to: 'Paris', value: 10 },
        { from: 'Tunis', to: 'gz', value: 30 },
        { from: 'Tunis', to: 'Nowhere', value: 30 },
      ],
    });
    const flows = c.svg.querySelectorAll('[data-part="flow"]');
    expect(flows).toHaveLength(2);
    expect(flows[0].querySelectorAll('path')).toHaveLength(2);
    expect(Number(flows[0].querySelector('path')?.getAttribute('stroke-width'))).toBeGreaterThan(
      Number(flows[1].querySelector('path')?.getAttribute('stroke-width')),
    );
    expect(c.toCSV()).toContain('Tunis,Gaza,30');
  });
  it('stands a spike at the middle of each place, as tall as its value', () => {
    const c = make({ type: 'spikemap', geo, values: { a: 10, b: 5 } });
    const spikes = [...c.svg.querySelectorAll('[data-part="series"] path')];
    const height = (p: Element) => {
      const ys = (p.getAttribute('d') ?? '')
        .match(/-?[\d.]+/g)!
        .map(Number)
        .filter((_, i) => i % 2);
      return Math.max(...ys) - Math.min(...ys);
    };
    expect(spikes).toHaveLength(2);
    const [a, b] = spikes.map(height).sort((x, y) => y - x);
    expect(a / b).toBeCloseTo(2, 0);
  });
  it('scatters one dot for each share, inside the place', () => {
    expect(perDot({ type: 'dotdensity', geo, series: [{ name: 'S', values: { a: 30000 } }] })).toBe(20);
    const dots = dotsIn(square('a', 0), 50, 3);
    expect(dots).toHaveLength(50);
    expect(dots.every(([x, y]) => x > 0 && x < 10 && y > 0 && y < 10)).toBe(true);
    expect(dotsIn(square('a', 0), 50, 3)).toEqual(dots);
    const c = make({ type: 'dotdensity', geo, per: 1, series: [{ name: 'S', values: { a: 40, b: 10 } }] });
    expect((c.svg.innerHTML.match(/h0/g) ?? []).length).toBe(50);
  });
  it('counts the points of each hexagon', () => {
    const points = Array.from({ length: 30 }, () => ({ lon: 5, lat: 5 }));
    const c = make({ type: 'hexbinmap', geo, points: [...points, { lon: 25, lat: 5 }] });
    expect(c.svg.querySelectorAll('[data-part="series"] path')).toHaveLength(2);
  });
  it('gathers close pins, and splits them when the map comes closer', () => {
    const pin = (x: number, y: number, i: number) => ({ p: { label: `P${i}`, lon: 0, lat: 0 }, i, x, y });
    expect(gather([pin(0, 0, 0), pin(10, 0, 1), pin(100, 0, 2)], 32).map((g) => g.length)).toEqual([2, 1]);
    expect(gather([pin(0, 0, 0), pin(10, 0, 1)], 0)).toHaveLength(2);
    const spec: ChartSpec = {
      type: 'pinmap',
      geo,
      zoom: true,
      points: [
        { label: 'One', lon: 5, lat: 5, value: 3 },
        { label: 'Two', lon: 5.3, lat: 5.2 },
        { label: 'Far', lon: 25, lat: 5 },
      ],
    };
    const c = make(spec);
    expect(c.svg.querySelectorAll('[data-part="cluster"]')).toHaveLength(1);
    c.svg.querySelector<SVGElement>('[data-part="cluster"]')?.dispatchEvent(new MouseEvent('click'));
    c.svg.querySelector<SVGElement>('[data-part="cluster"]')?.dispatchEvent(new MouseEvent('click'));
    expect(c.svg.querySelectorAll('[data-part="cluster"]')).toHaveLength(0);
    expect(c.svg.querySelectorAll('[data-part="point"]')).toHaveLength(3);
    // A pin opens its card, and closes it.
    c.svg.querySelector<SVGElement>('[data-part="point"]')?.dispatchEvent(new MouseEvent('click'));
    expect(c.svg.querySelector('[data-part="popup"]')?.textContent).toMatch(/One|Two|Far/);
    c.svg.querySelector<SVGElement>('[data-part="hover"]')?.dispatchEvent(new MouseEvent('click'));
    expect(c.svg.querySelector('[data-part="popup"]')).toBeNull();
  });
  it('draws a pie for each place, as large as its total, and its parts can be switched off', () => {
    const spec: ChartSpec = {
      type: 'piemap',
      geo,
      names: ['x', 'y'],
      places: [
        { label: 'Big', lon: 5, lat: 5, values: [40, 60] },
        { label: 'Small', lon: 25, lat: 5, values: [25, 0] },
      ],
    };
    const c = make(spec);
    const pies = c.svg.querySelectorAll('[data-part="pie"]');
    expect(pies).toHaveLength(2);
    expect(pies[0].querySelectorAll('path')).toHaveLength(2);
    expect(c.toCSV()).toContain('Small,25,0');
    c.svg.querySelector<SVGElement>('[data-part="legend-item"]')?.dispatchEvent(new MouseEvent('click'));
    expect(c.svg.querySelectorAll('[data-part="pie"]')).toHaveLength(1);
  });
  it('are fetched one by one', async () => {
    for (const k of kinds.slice(1)) {
      const c = await lazyChart(host(), sample(k, 2), { animation: false });
      expect(c.svg.querySelector('[data-part="series"]'), k).toBeTruthy();
    }
  });
});
