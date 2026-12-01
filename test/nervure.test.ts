import { afterEach, describe, expect, it, vi } from 'vitest';
import { createChart, labelStride, niceDomain, packCircles, squarify } from '../src/index.ts';
import { areaPath, linePath, ringPath } from '../src/core/path.ts';
import type { ChartSpec } from '../src/types.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 640 }, clientHeight: { value: 320 } });
  document.body.appendChild(d);
  return d;
};
const series = (svg: SVGSVGElement) => svg.querySelector('[data-part="series"]')!;
afterEach(() => {
  document.body.replaceChildren();
});

describe('scales', () => {
  it('rounds the domain and keeps zero when asked', () => {
    expect(niceDomain([3, 97], { zero: true })).toEqual({ min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] });
    expect(niceDomain([-12, 30], { zero: true, count: 4 }).ticks).toContain(0);
  });
  it('survives empty, constant and non finite data', () => {
    for (const v of [[], [0, 0], [5], [NaN, Infinity], [-3]]) {
      const d = niceDomain(v, { zero: true });
      expect(d.max).toBeGreaterThan(d.min);
      expect(d.ticks.length).toBeGreaterThan(1);
    }
  });
  it('skips labels instead of overlapping them', () => {
    expect(labelStride(24, 600, 60)).toBe(3);
    expect(labelStride(4, 600, 60)).toBe(1);
  });
});

describe('paths', () => {
  it('splits a line at gaps', () => {
    expect(linePath([[0, 0], [1, 1], null, [3, 3]])).toBe('M0 0L1 1M3 3');
  });
  it('closes one area per run', () => {
    expect(
      areaPath([[0, 0], [1, 0], null, [3, 0], [4, 0]], [[0, 9], [1, 9], null, [3, 9], [4, 9]]).match(/Z/g),
    ).toHaveLength(2);
  });
  it('draws a full ring', () => {
    expect(ringPath(0, 0, 5, 10, 0, Math.PI * 2).match(/Z/g)).toHaveLength(2);
  });
});

const specs: Record<string, ChartSpec> = {
  lines: {
    type: 'xy',
    categories: ['a', 'b', 'c'],
    legend: true,
    series: [
      { name: 'N', data: [1, null, 3], color: '#f00' },
      { name: 'N-1', data: [2, 2, 2], color: '#f00', dashed: true, legend: false },
    ],
  },
  bars: {
    type: 'xy',
    categories: ['a', 'b'],
    horizontal: true,
    series: [{ name: 'x', kind: 'bar', data: [5, -2], color: '#00f', showLabel: true }],
  },
  stacked: {
    type: 'xy',
    categories: ['a', 'b'],
    horizontal: true,
    stacked: true,
    totals: true,
    series: [
      { name: 'x', kind: 'bar', data: [5, 0], color: '#00f' },
      { name: 'y', kind: 'bar', data: [3, 4], color: '#0f0' },
    ],
  },
  pie: {
    type: 'pie',
    data: [
      { name: 'a', value: 1, color: '#111' },
      { name: 'b', value: 3, color: '#222' },
    ],
  },
  radar: {
    type: 'radar',
    indicators: [{ name: 'a' }, { name: 'b' }, { name: 'c' }],
    series: [{ name: 's', values: [1, 2, 3], color: '#111' }],
  },
  gauge: { type: 'gauge', value: 40, color: '#111', unit: '%', name: 'g' },
  scatter: {
    type: 'scatter',
    color: '#111',
    data: [
      { x: 1, y: 2, label: 'p', group: 'a' },
      { x: 3, y: 1, label: 'q', group: 'b' },
    ],
    legend: true,
    labels: true,
    lines: [{ at: 2 }, { value: 1.5, label: 'median' }],
  },
  notes: {
    type: 'xy',
    heading: 'H',
    subheading: 'S',
    xTitle: 'X',
    labelAngle: -45,
    categories: ['a', 'b'],
    axes: [{ title: 'Y' }],
    lines: [{ value: 9, label: 'Target' }, { at: 'b' }],
    annotations: [{ at: 'a', value: 2, text: 'Note' }],
    series: [{ name: 's', data: [1, 2], curve: 'smooth', showLabel: true, labels: ['one'] }],
  },
  treemap: {
    type: 'treemap',
    data: [
      { name: 'a', value: 5 },
      { name: 'b', value: 2 },
      { name: 'z', value: 0 },
    ],
  },
  pack: {
    type: 'pack',
    data: [
      { name: 'a', value: 5 },
      { name: 'b', value: 2 },
      { name: 'c', value: 2 },
    ],
  },
  funnel: {
    type: 'funnel',
    data: [
      { name: 'a', value: 10 },
      { name: 'b', value: 4 },
    ],
  },
  waterfall: {
    type: 'waterfall',
    data: [
      { name: 'a', value: 10, total: true },
      { name: 'b', value: -4 },
    ],
  },
  heatmap: { type: 'heatmap', rows: ['r'], columns: ['c', 'd'], values: [[1, null]], labels: true },
  timeline: {
    type: 'timeline',
    rows: ['r'],
    now: 3e9,
    bars: [{ row: 'r', start: 0, end: 5e9 }],
    marks: [
      { row: 'r', at: 1e9, label: 'm' },
      { row: 'unknown', at: 1e9 },
    ],
  },
  tree: { type: 'tree', root: { name: 'root', children: [{ name: 'k', children: [{ name: 'leaf' }] }] } },
};

describe('charts', () => {
  it.each(Object.entries(specs))('%s: no NaN, described, exportable', (_, spec) => {
    const c = createChart(host(), spec, { animate: false });
    expect(c.svg.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
    expect(c.svg.getAttribute('aria-label')).toBeTruthy();
    const out = c.toSVG();
    expect(out).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(out).not.toContain('data-part="hover"');
  });
  it.each([
    ['xy', { type: 'xy', categories: [], series: [] }],
    ['pie', { type: 'pie', data: [] }],
    ['radar', { type: 'radar', indicators: [], series: [] }],
    ['scatter', { type: 'scatter', data: [], color: '#111' }],
    ['gauge', { type: 'gauge', value: 0, max: 0, color: '#111' }],
    ['treemap', { type: 'treemap', data: [] }],
    ['pack', { type: 'pack', data: [] }],
    ['funnel', { type: 'funnel', data: [] }],
    ['waterfall', { type: 'waterfall', data: [] }],
    ['heatmap', { type: 'heatmap', rows: [], columns: [], values: [] }],
    ['timeline', { type: 'timeline', rows: ['r'] }],
    ['tree', { type: 'tree', root: { name: 'x' } }],
  ] as [string, ChartSpec][])('empty %s does not throw', (_, spec) => {
    expect(createChart(host(), spec).svg.outerHTML).not.toMatch(/NaN/);
  });

  it('stacks segments end to end and writes totals', () => {
    const c = createChart(host(), specs.stacked, { animate: false });
    expect(series(c.svg).querySelectorAll('path')).toHaveLength(3); // no shape for a zero
    expect([...series(c.svg).querySelectorAll('text')].map((t) => t.textContent)).toContain('8');
  });
  it('never parses a name as HTML', () => {
    const h = host();
    const c = createChart(
      h,
      { type: 'xy', categories: ['<img src=x>'], series: [{ name: '<b>x</b>', data: [1], color: '#111' }] },
      { animate: false },
    );
    c.svg
      .querySelector('[data-part="hover"]')!
      .dispatchEvent(new MouseEvent('pointermove', { clientX: 300, clientY: 100 }));
    expect(h.querySelector('img')).toBeNull();
    expect(h.querySelector('[role=tooltip]')!.textContent).toContain('<img src=x>');
  });
  it('calls back on click and on Enter for a scatter point with an id', () => {
    const onPointClick = vi.fn();
    const c = createChart(
      host(),
      {
        type: 'scatter',
        color: '#111',
        data: [
          { x: 1, y: 1, label: 'p', id: '7' },
          { x: 2, y: 2, label: 'q' },
        ],
        onPointClick,
      },
      { animate: false },
    );
    const dot = c.svg.querySelector('circle[role=button]')!;
    dot.dispatchEvent(new MouseEvent('click'));
    dot.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(onPointClick).toHaveBeenCalledTimes(2);
    expect(c.svg.querySelectorAll('circle[role=button]')).toHaveLength(1);
  });
  it('updates and cleans up', () => {
    const h = host();
    const c = createChart(h, specs.pie, { animate: false });
    c.update(specs.gauge);
    expect(c.svg.textContent).toContain('40');
    c.destroy();
    expect(h.children).toHaveLength(0);
  });
  it('takes colours from the palette, then from setColor, and gives them back', () => {
    const c = createChart(
      host(),
      { type: 'xy', categories: ['a'], series: [{ name: 's', data: [1], kind: 'bar' }] },
      { animate: false, theme: { palette: ['#123456'] } },
    );
    const fill = () => series(c.svg).querySelector('path')!.getAttribute('fill');
    expect(fill()).toBe('#123456');
    c.setPalette(['#abcdef']);
    expect(fill()).toBe('#abcdef');
    c.setColor('s', '#ff0000');
    expect(fill()).toBe('#ff0000');
    c.resetColors();
    expect(fill()).toBe('#123456');
  });
  it('keeps the series colour for a point without its own', () => {
    const c = createChart(
      host(),
      {
        type: 'xy',
        categories: ['a', 'b'],
        series: [{ name: 's', data: [1, 2], kind: 'bar', color: '#111111', colors: [undefined, '#222222'] }],
      },
      { animate: false },
    );
    expect([...series(c.svg).querySelectorAll('path')].map((p) => p.getAttribute('fill'))).toEqual([
      '#111111',
      '#222222',
    ]);
  });
  it('adds and clears notes and lines, which widen the scale', () => {
    const c = createChart(
      host(),
      { type: 'xy', categories: ['a'], series: [{ name: 's', data: [1] }] },
      { animate: false },
    );
    c.addAnnotation({ at: 'a', value: 50, text: 'Peak' });
    c.addLine({ value: 80, label: 'Goal' });
    expect(c.svg.querySelectorAll('[data-part=note],[data-part=line]')).toHaveLength(2);
    expect(c.svg.textContent).toContain('Goal');
    c.clearNotes();
    expect(c.svg.querySelectorAll('[data-part=note],[data-part=line]')).toHaveLength(0);
  });
  it('folds a node of a tree', () => {
    const c = createChart(host(), specs.tree, { animate: false });
    expect(c.svg.querySelectorAll('circle')).toHaveLength(3);
    c.svg.querySelectorAll('circle')[1].dispatchEvent(new MouseEvent('click'));
    expect(c.svg.querySelectorAll('circle')).toHaveLength(2);
  });
});

describe('layouts', () => {
  it('fills the treemap exactly, without overlap', () => {
    const boxes = squarify([6, 6, 4, 3, 2, 2, 1], { x: 0, y: 0, w: 600, h: 400 });
    expect(boxes.reduce((t, b) => t + b.w * b.h, 0)).toBeCloseTo(240000, 3);
    boxes.forEach((a, i) =>
      boxes
        .slice(i + 1)
        .forEach((b) =>
          expect(
            Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1e-6 &&
              Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1e-6,
          ).toBe(false),
        ),
    );
  });
  it('never overlaps packed circles', () => {
    const p = packCircles(Array.from({ length: 46 }, (_, i) => 20 - i * 0.4));
    p.forEach((a, i) =>
      p.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(a.r + b.r - 1e-4)),
    );
  });
});
