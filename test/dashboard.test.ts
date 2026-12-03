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

it('puts an icon before the title, from a name or an element, and draws it again on play', () => {
  const h = host();
  const made = vi.fn((name: string) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.dataset.name = name;
    return s;
  });
  const own = document.createElement('i');
  const d = createDashboard(h, {
    animation: false,
    icon: made,
    items: [
      { id: 'a', title: 'A', icon: 'bell', spec: bars() },
      { id: 'b', title: 'B', icon: own, spec: bars() },
      { id: 'c', title: 'C', spec: bars() },
      { id: 'd', icon: 'heart', spec: bars() },
    ],
  });
  const card = (id: string) => h.querySelector<HTMLElement>(`[data-id="${id}"]`)!;
  expect(card('a').querySelector('.nervure-card-title .nervure-card-icon svg')!.getAttribute('data-name')).toBe('bell');
  expect(card('a').querySelector('.nervure-card-icon')!.getAttribute('aria-hidden')).toBe('true');
  expect(card('a').querySelector('.nervure-card-title')!.textContent).toBe('A');
  expect(card('a').classList.contains('nv-icon-trigger')).toBe(true);
  expect(card('b').querySelector('.nervure-card-icon i')).toBe(own);
  expect(card('c').querySelector('.nervure-card-icon')).toBeNull();
  expect(card('c').classList.contains('nv-icon-trigger')).toBe(false);
  expect(card('d').querySelector('.nervure-card-title svg')).not.toBeNull();
  expect(made).toHaveBeenCalledWith('bell', expect.objectContaining({ id: 'a' }));
  const before = card('a').querySelector('.nervure-card-icon');
  d.play();
  expect(made).toHaveBeenCalledTimes(4);
  expect(card('a').querySelector('.nervure-card-icon')).not.toBe(before);
  expect(card('b').querySelector('.nervure-card-icon i')).toBe(own);
  d.destroy();
});
it('shows no icon for a name without the icon option', () => {
  const h = host();
  createDashboard(h, { animation: false, items: [{ id: 'a', title: 'A', icon: 'bell', spec: bars() }] });
  expect(h.querySelector('.nervure-card-icon')).toBeNull();
  expect(h.querySelector('.nervure-card-title')!.textContent).toBe('A');
});
it('gives every template card an icon that @nervure/icons has', async () => {
  const { existsSync } = await import('node:fs');
  const { template, templates, templateIcons } = await import('../src/templates.ts');
  for (const name of Object.keys(templates)) {
    const items = template(name, 7);
    expect(Object.keys(templateIcons[name]).sort()).toEqual(items.map((i) => i.id).sort());
    for (const item of items) {
      const name = item.icon as string;
      expect(typeof name).toBe('string');
      expect(existsSync(`${process.cwd()}/packages/icons/src/icons/${name}.ts`), name).toBe(true);
    }
  }
});
