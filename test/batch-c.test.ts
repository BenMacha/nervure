import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { createChart as lazyChart } from '../src/lazy.ts';
import { pfColumns } from '../src/charts/finance/pointfigure.ts';
import { cumulate } from '../src/charts/finance/depth.ts';
import { profile } from '../src/charts/finance/volumeprofile.ts';
import { deepest, underwater } from '../src/charts/finance/drawdown.ts';
import { yearReturn } from '../src/charts/finance/returns.ts';
import { toTime } from '../src/charts/time/gantt.ts';
import { sample } from '../src/samples.ts';
import type { ChartSpec } from '../src/types.ts';

const KINDS = [
  'pointfigure',
  'depth',
  'volumeprofile',
  'drawdown',
  'returns',
  'spiral',
  'gantt',
  'milestones',
  'clock',
];
const host = (w = 600, h = 320) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
const draw = (spec: ChartSpec, w?: number, h?: number) => createChart(host(w, h), spec, { animation: false });
afterEach(() => {
  document.body.replaceChildren();
});

describe('finance', () => {
  it('stacks X while prices rise and turns after the reversal', () => {
    const prices = [10, 11, 12, 13, 12.5, 11, 9.8, 10.5, 11, 13.2].map((close, i) => ({ label: String(i), close }));
    expect(pfColumns(prices, 1, 3)).toEqual([
      { label: '1', up: true, from: 10, to: 13 },
      { label: '6', up: false, from: 12, to: 10 },
      { label: '9', up: true, from: 11, to: 13 },
    ]);
    expect(pfColumns(prices, 1, 5)).toHaveLength(1);
    expect(pfColumns([], 1)).toEqual([]);
  });
  it('adds up the book from the best price outwards', () => {
    const bids = cumulate(
      [
        { price: 9, size: 2 },
        { price: 9.5, size: 1 },
        { price: 8, size: -3 },
      ],
      true,
    );
    expect(bids).toEqual([
      { price: 9.5, total: 1 },
      { price: 9, total: 3 },
    ]);
    const c = draw(sample('depth'));
    expect(c.svg.querySelector('[data-series="Bids"]')).not.toBeNull();
    expect(c.svg.textContent).toContain('spread');
  });
  it('shares the volume of a candle over its range and marks the busiest level', () => {
    const v = profile([{ label: 'a', open: 0, high: 4, low: 0, close: 4, volume: 40 }], 4, 0, 4);
    expect(v).toEqual([10, 10, 10, 10]);
    const c = draw(sample('volumeprofile'));
    expect(c.svg.querySelectorAll('[data-poc="true"]')).toHaveLength(1);
    expect(c.svg.textContent).toContain('POC');
  });
  it('measures the fall from the running peak', () => {
    const list = underwater([100, 120, 90, 60, 130, 117].map((value, i) => ({ label: String(i), value })));
    expect(list.map((d) => Math.round(d.drawdown))).toEqual([0, 0, -25, -50, 0, -10]);
    expect(deepest(list)).toEqual({ from: 1, at: 3, to: 4 });
    expect(draw({ type: 'drawdown', data: list }).svg.textContent).toContain('Max -50 %');
  });
  it('compounds the months of a year', () => {
    expect(yearReturn({ year: 2024, months: [10, 10] })).toBeCloseTo(21);
    expect(yearReturn({ year: 2024, months: [null] })).toBeNull();
    const c = draw(sample('returns'));
    expect(c.svg.querySelectorAll('[data-part="series"] rect')).toHaveLength(6 * 13);
    expect(c.toCSV()).toContain('Year %');
  });
});

describe('time', () => {
  it('reads dates as text or numbers', () => {
    expect(toTime('2026-01-01')).toBe(Date.UTC(2026, 0, 1));
    expect(toTime(5)).toBe(5);
    expect(toTime(undefined)).toBeNaN();
  });
  it('links the tasks of a Gantt chart and draws milestones as diamonds', () => {
    const c = draw(sample('gantt'));
    expect(c.svg.querySelectorAll('[data-link]')).toHaveLength(6);
    expect(c.svg.querySelector('[data-link="build>test"]')).not.toBeNull();
    expect(c.svg.querySelectorAll('[data-milestone]')).toHaveLength(1);
    expect(c.svg.querySelector('[data-part="today"]')).not.toBeNull();
    let clicked = '';
    const d = draw({ ...(sample('gantt') as ChartSpec & { type: 'gantt' }), onItemClick: (id) => (clicked = id) });
    d.svg.querySelector<SVGElement>('[data-series="Build"]')!.dispatchEvent(new Event('click'));
    expect(clicked).toBe('build');
  });
  it('ignores links to unknown tasks and bad dates', () => {
    const c = draw({
      type: 'gantt',
      tasks: [
        { id: 'a', name: 'A', start: '2026-01-01', end: '2026-01-10', after: ['nope', 'a'] },
        { id: 'b', name: 'B', start: 'soon' },
      ],
    });
    expect(c.svg.querySelectorAll('[data-link]')).toHaveLength(0);
    expect(c.svg.outerHTML).not.toMatch(/NaN/);
  });
  it('puts milestones on both sides when wide, on one side when narrow', () => {
    const wide = draw(sample('milestones'), 640, 420);
    const narrow = draw(sample('milestones'), 300, 420);
    const xs = (c: ReturnType<typeof draw>) =>
      new Set(
        [...c.svg.querySelectorAll('[data-series] > rect:first-of-type')].map((r) => Number(r.getAttribute('x')) < 300),
      );
    expect(xs(wide).size).toBe(2);
    expect(xs(narrow).size).toBe(1);
    expect(wide.svg.querySelectorAll('[data-done="true"]')).toHaveLength(4);
  });
  it('draws a bar for each hour of each series, and hides a series from the legend', () => {
    const c = draw(sample('clock'));
    const bars = c.svg.querySelectorAll('[data-hour]').length;
    expect(bars).toBeGreaterThan(30);
    c.svg
      .querySelector<SVGElement>('[data-part="legend-item"][data-series="Weekend"]')!
      .dispatchEvent(new Event('click'));
    expect(c.svg.querySelectorAll('[data-series="Weekend"][data-hour]')).toHaveLength(0);
    expect(c.toCSV().split('\r\n')).toHaveLength(25);
  });
  it('winds one turn per period', () => {
    const c = draw(sample('spiral'), 500, 500);
    expect(c.svg.querySelectorAll('[data-part="series"] path')).toHaveLength(60);
    expect(c.svg.textContent).toContain('2025');
  });
});

describe('batch C', () => {
  it('never throws on empty or odd data', () => {
    const odd: ChartSpec[] = [
      { type: 'pointfigure', data: [] },
      { type: 'pointfigure', data: [{ label: 'a', close: 5 }], box: -1 },
      { type: 'depth', bids: [], asks: [] },
      { type: 'depth', bids: [{ price: 1, size: 1 }], asks: [] },
      { type: 'volumeprofile', data: [] },
      { type: 'volumeprofile', data: [{ label: 'a', open: 1, high: 1, low: 1, close: 1 }] },
      { type: 'drawdown', data: [] },
      { type: 'drawdown', data: [{ label: 'a', value: 0 }] },
      { type: 'returns', data: [] },
      { type: 'returns', data: [{ year: 2024, months: [] }] },
      { type: 'spiral', data: [] },
      { type: 'spiral', data: [{ label: 'a', value: 3 }], period: 0 },
      { type: 'gantt', tasks: [] },
      { type: 'milestones', data: [] },
      { type: 'milestones', data: [{ date: 'Now', title: 'Only one' }] },
      { type: 'clock', series: [] },
      { type: 'clock', series: [{ name: 'A', data: [] }] },
    ];
    for (const spec of odd)
      for (const [w, h] of [
        [600, 320],
        [90, 60],
      ]) {
        const c = draw(spec, w, h);
        expect(c.svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
        expect(c.svg.getAttribute('aria-label')).toBeTruthy();
        expect(c.toCSV()).not.toMatch(/NaN|undefined/);
      }
  });
  it('draws each sample at 300 px, in the dark theme, and exports it', () => {
    for (const kind of KINDS) {
      const c = createChart(host(300, 260), sample(kind, 2), { animation: false, theme: 'dark' });
      expect(c.svg.querySelector('[data-part="series"]')?.childNodes.length, kind).toBeGreaterThan(0);
      const svg = c.toSVG();
      expect(new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')).toBeNull();
    }
  });
  it('animates on entry', () => {
    for (const kind of KINDS) {
      const c = createChart(host(), sample(kind, 1));
      expect(c.svg.outerHTML.length, kind).toBeGreaterThan(500);
      c.destroy();
    }
  });
  it('loads each type on demand', async () => {
    for (const kind of KINDS) {
      const c = await lazyChart(host(), sample(kind), { animation: false });
      expect(c.svg.innerHTML.length, kind).toBeGreaterThan(300);
    }
  });
});
