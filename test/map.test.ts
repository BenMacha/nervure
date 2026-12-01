import { afterEach, describe, expect, it, vi } from 'vitest';
import { createChart } from '../src/index.ts';
import { topoFeatures } from '../src/geo/features.ts';
import { areaOf } from '../src/geo/features.ts';
import {
  azimuthalEqualArea,
  conic,
  equalEarth,
  gallPeters,
  greatCircle,
  mercator,
  naturalEarth,
  orthographic,
} from '../src/geo/projections.ts';
import type { ChartSpec, FeatureCollection, Topology } from '../src/types.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 640 }, clientHeight: { value: 320 } });
  document.body.appendChild(d);
  return d;
};
const make = (spec: ChartSpec) => createChart(host(), spec, { animation: false });
const square = (id: string, x: number): FeatureCollection['features'][number] => ({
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
afterEach(() => {
  document.body.replaceChildren();
});

describe('maps', () => {
  it('keeps north up, and hides the far side of a globe', () => {
    for (const p of [mercator, naturalEarth, conic([0, 40, 10, 50]), orthographic([5, 45])])
      expect(p(5, 48)![1]).toBeLessThan(p(5, 42)![1]);
    expect(orthographic([0, 0])(180, 0)).toBeNull();
    expect(mercator(0, 90)!.every(Number.isFinite)).toBe(true);
  });
  it('follows the great circle', () => {
    const path = greatCircle([0, 0], [90, 0], 2);
    expect(path[1][0]).toBeCloseTo(45);
    expect(greatCircle([1, 1], [1, 1])).toHaveLength(2);
  });
  it('reads TopoJSON, quantized and with reversed arcs', () => {
    const t: Topology = {
      type: 'Topology',
      transform: { scale: [2, 2], translate: [10, 10] },
      arcs: [
        [
          [0, 0],
          [1, 0],
        ],
        [
          [0, 0],
          [0, 1],
          [1, 0],
        ],
      ],
      objects: { o: { type: 'GeometryCollection', geometries: [{ type: 'Polygon', id: 7, arcs: [[1, ~0]] }] } },
    };
    expect(topoFeatures(t)[0]).toMatchObject({
      id: 7,
      geometry: {
        coordinates: [
          [
            [10, 10],
            [10, 12],
            [12, 12],
            [10, 10],
          ],
        ],
      },
    });
    expect(() => topoFeatures(t, 'nope')).toThrow(/nope/);
  });
  it('gives the clicked place, with the keyboard too', () => {
    const onFeatureClick = vi.fn();
    const c = make({ type: 'map', geo, onFeatureClick });
    c.svg.querySelector('[data-series="b"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(onFeatureClick.mock.calls[0][0]).toBe('b');
  });
  it('zooms with the buttons and comes back', () => {
    const c = make({ type: 'map', geo, zoom: true });
    const d = () => c.svg.querySelector('[data-series="a"]')!.getAttribute('d');
    const first = d();
    c.svg.querySelector('[aria-label="Zoom in"]')!.dispatchEvent(new MouseEvent('click'));
    expect(d()).not.toBe(first);
    c.resetZoom();
    expect(d()).toBe(first);
  });
});

it('draws finite numbers with every projection', () => {
  for (const projection of [
    'mercator',
    'equirectangular',
    'naturalEarth',
    'equalEarth',
    'gallPeters',
    'conic',
    'orthographic',
  ] as const)
    expect(
      make({
        type: 'map',
        geo,
        projection,
        values: { a: 3, b: null },
        legend: true,
        zoom: true,
        points: [{ lon: 5, lat: 5, label: 'P', value: 2 }],
        routes: [{ from: [0, 0], to: [30, 10], label: 'R' }],
      }).svg.outerHTML,
    ).not.toMatch(/NaN|Infinity|undefined/);
});

describe('true sizes', () => {
  const cell = (lat: number): FeatureCollection['features'][number] => ({
    type: 'Feature',
    id: String(lat),
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [0, lat],
          [2, lat],
          [2, lat + 2],
          [0, lat + 2],
          [0, lat],
        ],
      ],
    },
  });
  const drawn = (project: typeof equalEarth, lat: number) => {
    const p = [
      [0, lat],
      [2, lat],
      [2, lat + 2],
      [0, lat + 2],
    ].map(([x, y]) => project(x, y)!);
    return (
      Math.abs(
        p.reduce((t, [x, y], i) => {
          const [a, b] = p[(i + 1) % 4];
          return t + x * b - a * y;
        }, 0),
      ) / 2
    );
  };
  it('keeps areas in proportion on equal-area projections, and not on mercator', () => {
    const truth = areaOf(cell(60)) / areaOf(cell(0));
    for (const p of [equalEarth, gallPeters]) expect(drawn(p, 60) / drawn(p, 0)).toBeCloseTo(truth, 2);
    expect(drawn(azimuthalEqualArea([1, 61]), 60) / drawn(azimuthalEqualArea([1, 1]), 0)).toBeCloseTo(truth, 2);
    expect(drawn(mercator, 60) / drawn(mercator, 0)).toBeGreaterThan(truth * 3);
  });
  it('measures square kilometres', () => {
    expect(areaOf(cell(0))).toBeGreaterThan(49000);
    expect(areaOf(cell(0))).toBeLessThan(50000);
  });
});
