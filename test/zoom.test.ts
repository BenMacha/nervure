import { afterEach, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { zoomAt } from '../src/core/zoom.ts';
import { sample } from '../src/samples.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 600 }, clientHeight: { value: 300 } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});

it('keeps the point under the pointer, and the drawing in its frame', () => {
  const p = { k: 1, x: 0, y: 0 };
  zoomAt(p, 2, 100, 50, 600, 300);
  expect((100 - p.x) / p.k).toBeCloseTo(100);
  expect((50 - p.y) / p.k).toBeCloseTo(50);
  for (let i = 0; i < 40; i++) zoomAt(p, 1.5, 0, 0, 600, 300);
  expect(p.k).toBe(12);
  for (let i = 0; i < 60; i++) zoomAt(p, 0.5, 600, 300, 600, 300);
  expect(p.k).toBe(1);
  expect(Math.abs(p.x) + Math.abs(p.y)).toBe(0);
});
it('zooms any chart, and leaves no trace', () => {
  for (const kind of ['sankey', 'network', 'flowchart', 'timeline', 'treemap']) {
    const d = host();
    const c = createChart(d, sample(kind, 4), { animation: false, zoom: true });
    const g = () => c.svg.querySelector('[data-part="chart"]')!.getAttribute('transform');
    c.svg.querySelector('[aria-label="Zoom in"]')!.dispatchEvent(new MouseEvent('click'));
    expect(g()).toContain('scale(1.5)');
    c.refresh(sample(kind, 5));
    expect(g()).toContain('scale(1.5)');
    expect(c.toSVG()).not.toContain('Zoom in');
    c.resetZoom();
    expect(g()).toContain('scale(1)');
    c.update(sample(kind, 4), { zoom: false });
    expect(c.svg.querySelector('[data-part="controls"]')).toBeNull();
    c.destroy();
  }
});
it('shows a part of the prices, with averages that remember the rest', () => {
  const spec = sample('candlestick', 4);
  const c = createChart(host(), spec, { animation: false });
  const candles = () => c.svg.querySelectorAll('[data-direction]').length;
  const all = candles();
  c.zoom(30, 40);
  expect(candles()).toBe(11);
  expect(c.svg.querySelector('[data-series="MA 20"]')!.getAttribute('d')).toContain('C');
  c.resetZoom();
  expect(candles()).toBe(all);
});
