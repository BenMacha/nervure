import { afterEach, expect, it, vi } from 'vitest';
import { createDashboard } from '../src/dashboard.ts';
import { chartController } from '../src/stimulus.ts';
import type { ChartSpec } from '../src/types.ts';

const bars = (name = 'x'): ChartSpec => ({
  type: 'xy',
  legend: true,
  categories: ['a', 'b'],
  series: [
    { name, kind: 'bar', data: [1, 2] },
    { name: 'y', data: [2, 1] },
  ],
});
const host = () => {
  const d = document.createElement('div');
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});

it('lays out cards, moves them and cleans up', () => {
  const h = host();
  const onMove = vi.fn();
  const d = createDashboard(h, {
    animation: false,
    editable: true,
    onMove,
    items: [
      { id: 'a', title: 'A', spec: bars(), width: 8, height: 2 },
      { id: 'b', title: '<b>B</b>', spec: bars() },
    ],
  });
  expect([...h.querySelectorAll('.nervure-card-title')].map((x) => x.textContent)).toEqual(['A', '<b>B</b>']);
  expect(h.querySelector<HTMLElement>('[data-id="a"]')!.style.gridColumn).toContain('span 8');
  h.querySelector('[data-id="b"] h3')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
  expect(d.order()).toEqual(['b', 'a']);
  expect(onMove).toHaveBeenCalledWith(['b', 'a']);
  d.add({ id: 'c', spec: bars() });
  expect(() => {
    d.add({ id: 'c', spec: bars() });
  }).toThrow(/already/);
  d.remove('a');
  expect(d.order()).toEqual(['b', 'c']);
  d.destroy();
  expect(h.children).toHaveLength(0);
});
it('links legends', () => {
  const h = host();
  const d = createDashboard(h, {
    animation: false,
    link: true,
    items: [
      { id: 'a', spec: bars() },
      { id: 'b', spec: bars() },
    ],
  });
  d.chart('a')!.svg.querySelector('[data-part="legend-item"][data-series="x"]')!.dispatchEvent(new MouseEvent('click'));
  expect(d.chart('b')!.svg.querySelectorAll('path[data-series="x"]')).toHaveLength(0);
  d.chart('b')!.svg.querySelector('[data-part="legend-item"][data-series="x"]')!.dispatchEvent(new MouseEvent('click'));
  expect(d.chart('a')!.svg.querySelectorAll('path[data-series="x"]')).toHaveLength(2);
});
it('is a Stimulus controller', () => {
  class Base {
    element = host();
    specValue = bars();
    optionsValue = { animation: false };
  }
  const C = chartController(Base) as unknown as new () => Base & {
    connect(): void;
    disconnect(): void;
    specValueChanged(): void;
  };
  const c = new C();
  const ready = vi.fn();
  c.element.addEventListener('chart:ready', ready);
  c.connect();
  expect(ready).toHaveBeenCalled();
  expect(c.element.querySelector('svg')).not.toBeNull();
  c.specValue = { type: 'gauge', value: 12 };
  c.specValueChanged();
  expect(c.element.textContent).toContain('12');
  c.disconnect();
  expect(c.element.querySelector('svg')).toBeNull();
});

it('has templates that can all be drawn', async () => {
  const { template, templates } = await import('../src/templates.ts');
  for (const name of Object.keys(templates)) {
    const h = host();
    const d = createDashboard(h, { animation: false, items: template(name, 7) });
    expect(h.querySelectorAll('svg.nervure').length).toBeGreaterThan(6);
    expect(h.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    d.destroy();
  }
  expect(() => template('nope')).toThrow(/nope/);
});
