import { afterEach, describe, expect, it, vi } from 'vitest';
import { createChart } from '../src/index.ts';
import { sample } from '../src/samples.ts';
import { clock, fillColor, hours } from '../src/charts/places/kit.ts';
import type { ChartSpec } from '../src/types.ts';

const KINDS = [
  'metro',
  'departures',
  'arena',
  'parking',
  'warehouse',
  'rooms',
  'queue',
  'lift',
  'property',
  'amenities',
  'skyline',
  'busline',
  'expo',
  'marina',
  'energy',
  'isochrone',
  'wayfinding',
  'train',
  'marey',
];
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

describe('places', () => {
  it('reads times of day', () => {
    expect(hours('08:30')).toBe(8.5);
    expect(hours('8h15')).toBe(8.25);
    expect(hours(13.5)).toBe(13.5);
    expect(hours('soon')).toBeNull();
    expect(hours(Number.NaN)).toBeNull();
    expect(clock(8.5)).toBe('08:30');
    expect(clock(24.25)).toBe('00:15');
  });
  it('colours a share by how full it is', () => {
    expect(new Set([0.2, 0.6, 0.9, 1].map(fillColor)).size).toBe(4);
  });
  it('has a sample, a text and a table for each type, in both themes', () => {
    for (const kind of KINDS)
      for (const theme of ['light', 'dark'] as const) {
        const c = createChart(host(), sample(kind, 2), { animation: false, theme });
        expect(c.svg.querySelector('[data-part="series"], g')).toBeTruthy();
        expect(c.svg.getAttribute('aria-label')?.length).toBeGreaterThan(5);
        expect(c.toCSV().split('\r\n').length).toBeGreaterThan(1);
        c.destroy();
      }
  });
  it('draws nothing false with empty or odd data', () => {
    const odd: ChartSpec[] = [
      { type: 'metro', stations: [], lines: [] },
      { type: 'metro', stations: [{ id: 'a', x: 1, y: 1 }], lines: [{ name: 'L', stations: ['a', 'nope', 'a'] }] },
      { type: 'departures', data: [] },
      { type: 'departures', data: [{ time: '', destination: '', delay: Number.NaN }] },
      { type: 'arena', sections: [] },
      { type: 'arena', sections: [{ name: 'A', capacity: 0, sold: 5, tier: 4 }] },
      { type: 'parking', rows: [] },
      { type: 'parking', rows: [{ name: 'A', spaces: [null, null] }] },
      { type: 'warehouse', racks: [] },
      { type: 'warehouse', racks: [{ name: 'A', levels: [[], [null, 3, -1]] }] },
      { type: 'rooms', rooms: [], bookings: [] },
      {
        type: 'rooms',
        rooms: [{ name: 'A' }],
        bookings: [
          { room: 'A', from: 'x', to: 'y' },
          { room: 'B', from: 20, to: 7 },
        ],
        start: 12,
        end: 12,
      },
      { type: 'queue', counters: [] },
      {
        type: 'queue',
        counters: [
          { name: 'A', waiting: -3 },
          { name: 'B', waiting: 500, open: false },
        ],
      },
      { type: 'lift', floors: [] },
      { type: 'lift', floors: [{ name: 'G' }], cars: [{ name: 'A', floor: 'nope', load: 7 }] },
      { type: 'property', name: '', price: 0, area: 0 },
      { type: 'property', name: 'A', price: 100, area: 10, compare: [{ name: 'x', value: -5 }] },
      { type: 'amenities', data: [] },
      { type: 'amenities', data: [{ name: 'A', score: 40 }] },
      { type: 'skyline', data: [] },
      { type: 'skyline', data: [{ name: 'A', value: -10 }] },
      { type: 'busline', stops: [] },
      { type: 'busline', stops: [{ name: 'A', off: 9 }], at: 40 },
      { type: 'expo', width: 0, depth: 0, stands: [] },
      { type: 'expo', width: 10, depth: 10, stands: [{ id: 'A', x: 8, y: 8, width: 9, depth: -2, state: 'free' }] },
      { type: 'marina', pontoons: [] },
      { type: 'marina', pontoons: [{ name: 'A', berths: [{ length: 0, boat: 40 }] }] },
      { type: 'energy', value: Number.NaN },
      { type: 'energy', value: -5, gas: 9999 },
      { type: 'isochrone', origin: '', places: [] },
      { type: 'isochrone', origin: 'A', rings: [], places: [{ name: 'B', minutes: 999, bearing: -30 }] },
      { type: 'wayfinding', steps: [] },
      { type: 'wayfinding', steps: [{ turn: 'left', text: '', distance: -4 }], current: 9 },
      { type: 'train', cars: [] },
      { type: 'train', cars: [{ load: 3 }, { load: -1 }] },
      { type: 'marey', stations: [], trains: [] },
      { type: 'marey', stations: [{ name: 'A', km: 0 }], trains: [{ name: 'T', times: ['x', null] }] },
    ];
    for (const spec of odd)
      for (const [w, h] of [
        [640, 360],
        [40, 30],
      ]) {
        const c = make(spec, w, h);
        expect(c.svg.outerHTML, spec.type).not.toMatch(/NaN|Infinity|undefined/);
        expect(c.svg.outerHTML, spec.type).not.toMatch(/(width|height|r|rx|ry)="-/);
        expect(c.toCSV(), spec.type).not.toMatch(/NaN|undefined/);
        c.destroy();
      }
  });
  it('calls back when a place is clicked', () => {
    for (const kind of KINDS.filter((k) => !['property', 'amenities', 'energy'].includes(k))) {
      const onItemClick = vi.fn();
      const c = make({ ...sample(kind, 3), onItemClick } as ChartSpec);
      const button = c.svg.querySelector<SVGElement>('[role="button"]:not([data-part="legend-item"])');
      expect(button, kind).toBeTruthy();
      button?.dispatchEvent(new MouseEvent('click'));
      expect(onItemClick, kind).toHaveBeenCalledTimes(1);
      expect(typeof onItemClick.mock.calls[0][0], kind).toBe('string');
      c.destroy();
    }
  });
  it('writes the figures of the data', () => {
    const energy = make({ type: 'energy', value: 200, gas: 8 });
    expect(energy.svg.textContent).toContain('200');
    expect(energy.svg.getAttribute('aria-label')).toMatch(/\bD\b/);
    const queue = make({ type: 'queue', counters: [{ name: 'Desk 1', waiting: 5, minutes: 3 }] });
    expect(queue.svg.textContent).toContain('15');
    const lift = make({ type: 'lift', floors: [{ name: 'G', up: 42 }] });
    expect(lift.toCSV()).toContain('42');
  });
});
