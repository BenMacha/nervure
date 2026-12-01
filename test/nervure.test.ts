import { afterEach, describe, expect, it, vi } from 'vitest';
import { createChart, labelStride, niceDomain } from '../src/index.ts';
import { areaPath, linePath, ringPath } from '../src/path.ts';
import type { ChartSpec } from '../src/types.ts';

const host = () => { const d = document.createElement('div'); Object.defineProperties(d, { clientWidth: { value: 640 }, clientHeight: { value: 320 } }); document.body.appendChild(d); return d; };
const series = (svg: SVGSVGElement) => svg.querySelector('[data-part="series"]')!;
afterEach(() => { document.body.replaceChildren(); });

describe('scales', () => {
  it('rounds the domain and keeps zero when asked', () => {
    expect(niceDomain([3, 97], { zero: true })).toEqual({ min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] });
    expect(niceDomain([-12, 30], { zero: true, count: 4 }).ticks).toContain(0);
  });
  it('survives empty, constant and non finite data', () => {
    for (const v of [[], [0, 0], [5], [NaN, Infinity], [-3]]) { const d = niceDomain(v, { zero: true }); expect(d.max).toBeGreaterThan(d.min); expect(d.ticks.length).toBeGreaterThan(1); }
  });
  it('skips labels instead of overlapping them', () => { expect(labelStride(24, 600, 60)).toBe(3); expect(labelStride(4, 600, 60)).toBe(1); });
});

describe('paths', () => {
  it('splits a line at gaps', () => { expect(linePath([[0, 0], [1, 1], null, [3, 3]])).toBe('M0 0L1 1M3 3'); });
  it('closes one area per run', () => { expect(areaPath([[0, 0], [1, 0], null, [3, 0], [4, 0]], [[0, 9], [1, 9], null, [3, 9], [4, 9]]).match(/Z/g)).toHaveLength(2); });
  it('draws a full ring', () => { expect(ringPath(0, 0, 5, 10, 0, Math.PI * 2).match(/Z/g)).toHaveLength(2); });
});

const specs: Record<string, ChartSpec> = {
  lines: { type: 'xy', categories: ['a', 'b', 'c'], legend: true, series: [{ name: 'N', data: [1, null, 3], color: '#f00' }, { name: 'N-1', data: [2, 2, 2], color: '#f00', dashed: true, legend: false }] },
  bars: { type: 'xy', categories: ['a', 'b'], horizontal: true, series: [{ name: 'x', kind: 'bar', data: [5, -2], color: '#00f', showLabel: true }] },
  stacked: { type: 'xy', categories: ['a', 'b'], horizontal: true, stacked: true, totals: true, series: [{ name: 'x', kind: 'bar', data: [5, 0], color: '#00f' }, { name: 'y', kind: 'bar', data: [3, 4], color: '#0f0' }] },
  pie: { type: 'pie', data: [{ name: 'a', value: 1, color: '#111' }, { name: 'b', value: 3, color: '#222' }] },
  radar: { type: 'radar', indicators: [{ name: 'a' }, { name: 'b' }, { name: 'c' }], series: [{ name: 's', values: [1, 2, 3], color: '#111' }] },
  gauge: { type: 'gauge', value: 40, color: '#111', unit: '%', name: 'g' },
  scatter: { type: 'scatter', color: '#111', data: [{ x: 1, y: 2, label: 'p' }] },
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
    ['xy', { type: 'xy', categories: [], series: [] }], ['pie', { type: 'pie', data: [] }], ['radar', { type: 'radar', indicators: [], series: [] }],
    ['scatter', { type: 'scatter', data: [], color: '#111' }], ['gauge', { type: 'gauge', value: 0, max: 0, color: '#111' }],
  ] as [string, ChartSpec][])('empty %s does not throw', (_, spec) => { expect(createChart(host(), spec).svg.outerHTML).not.toMatch(/NaN/); });

  it('stacks segments end to end and writes totals', () => {
    const c = createChart(host(), specs.stacked, { animate: false });
    expect(series(c.svg).querySelectorAll('path')).toHaveLength(3); // no shape for a zero
    expect([...series(c.svg).querySelectorAll('text')].map((t) => t.textContent)).toContain('8');
  });
  it('never parses a name as HTML', () => {
    const h = host();
    const c = createChart(h, { type: 'xy', categories: ['<img src=x>'], series: [{ name: '<b>x</b>', data: [1], color: '#111' }] }, { animate: false });
    c.svg.querySelector('[data-part="hover"]')!.dispatchEvent(new MouseEvent('pointermove', { clientX: 300, clientY: 100 }));
    expect(h.querySelector('img')).toBeNull();
    expect(h.querySelector('[role=tooltip]')!.textContent).toContain('<img src=x>');
  });
  it('calls back on click and on Enter for a scatter point with an id', () => {
    const onPointClick = vi.fn();
    const c = createChart(host(), { type: 'scatter', color: '#111', data: [{ x: 1, y: 1, label: 'p', id: '7' }, { x: 2, y: 2, label: 'q' }], onPointClick }, { animate: false });
    const dot = c.svg.querySelector('circle[role=button]')!;
    dot.dispatchEvent(new MouseEvent('click')); dot.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(onPointClick).toHaveBeenCalledTimes(2);
    expect(c.svg.querySelectorAll('circle[role=button]')).toHaveLength(1);
  });
  it('updates and cleans up', () => {
    const h = host(); const c = createChart(h, specs.pie, { animate: false });
    c.update(specs.gauge); expect(c.svg.textContent).toContain('40');
    c.destroy(); expect(h.children).toHaveLength(0);
  });
});
