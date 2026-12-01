import { afterEach, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { createDashboard } from '../src/dashboard.ts';
import type { ChartSpec, RenderOptions } from '../src/types.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 600 }, clientHeight: { value: 300 } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});
const sales: ChartSpec = {
  type: 'xy',
  categories: ['Jan', 'Feb', 'Mar'],
  series: [
    { name: 'Sales', data: [10, 20, 30], kind: 'bar' },
    { name: 'Goal', data: [15, 15, 25] },
  ],
};
const make = (spec: ChartSpec, o: RenderOptions = {}) => {
  const d = host();
  return { d, c: createChart(d, spec, { animation: false, ...o }) };
};
const press = (svg: SVGSVGElement, key: string) =>
  svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
const live = (d: HTMLElement) => d.querySelector('[aria-live]')!.textContent;
const tip = (d: HTMLElement) => d.querySelector('.nervure-tooltip')!;

it('reads every mark with the arrow keys', () => {
  const { d, c } = make(sales, { locale: 'en-GB' });
  expect(c.svg.getAttribute('tabindex')).toBe('0');
  c.svg.focus();
  press(c.svg, 'ArrowRight');
  expect(live(d)).toBe('Sales, Jan: 10');
  // the bar gets a ring, and the tooltip opens
  expect(c.svg.querySelectorAll('[data-part="guide"] path')).toHaveLength(2);
  expect((tip(d) as HTMLElement).style.opacity).toBe('1');
  press(c.svg, 'ArrowRight');
  expect(live(d)).toBe('Sales, Feb: 20');
  press(c.svg, 'ArrowDown');
  expect(live(d)).toBe('Goal, Feb: 15');
  expect(c.svg.querySelectorAll('[data-part="guide"] circle')).toHaveLength(2);
  press(c.svg, 'End');
  expect(live(d)).toBe('Goal, Mar: 25');
  press(c.svg, 'ArrowRight');
  expect(live(d)).toBe('Goal, Mar: 25');
  press(c.svg, 'Home');
  press(c.svg, 'ArrowUp');
  expect(live(d)).toBe('Sales, Jan: 10');
  // the ring is never exported
  expect(c.toSVG()).not.toContain('stroke-width="5"');
  press(c.svg, 'Escape');
  expect(c.svg.querySelector('[data-part="guide"] path')).toBeNull();
  expect((tip(d) as HTMLElement).style.opacity).toBe('0');
});

it('maps pie slices, treemap items and scatter points, and clicks with Enter', () => {
  const { d, c } = make({
    type: 'pie',
    data: [
      { name: 'Tea', value: 3 },
      { name: 'Coffee', value: 1 },
    ],
  });
  press(c.svg, 'ArrowRight');
  expect(live(d)).toMatch(/^Tea, 3 \(75/);
  press(c.svg, 'ArrowRight');
  expect(live(d)).toMatch(/^Coffee/);

  let clicked = '';
  const t = make({
    type: 'treemap',
    data: [
      { name: 'A', value: 5, id: 'a' },
      { name: 'B', value: 2, id: 'b' },
    ],
    onItemClick: (id) => (clicked = id),
  });
  press(t.c.svg, 'ArrowRight');
  press(t.c.svg, 'ArrowRight');
  expect(live(t.d)).toBe('B, 2');
  press(t.c.svg, 'Enter');
  expect(clicked).toBe('b');

  const s = make({
    type: 'scatter',
    data: [
      { x: 5, y: 1, label: 'Late', group: 'North' },
      { x: 1, y: 2, label: 'Early', group: 'North' },
      { x: 3, y: 3, label: 'South one', group: 'South' },
    ],
  });
  press(s.c.svg, 'ArrowRight');
  expect(live(s.d)).toMatch(/^North, Early/);
  press(s.c.svg, 'ArrowRight');
  expect(live(s.d)).toMatch(/^North, Late/);
  press(s.c.svg, 'ArrowDown');
  expect(live(s.d)).toMatch(/^South, South one/);
});

it('reads the rows of the table when a chart has no marks of its own', () => {
  const { d, c } = make({ type: 'gauge', value: 72, name: 'Score' });
  press(c.svg, 'ArrowRight');
  expect(live(d)).not.toBe('');
  expect(c.svg.querySelector('[data-part="guide"] circle, [data-part="guide"] path')).toBeNull();
  const off = make(sales, { keyboard: false });
  expect(off.c.svg.hasAttribute('tabindex')).toBe(false);
});

it('draws the data as a table: below, beside, or behind a button', () => {
  const below = make(sales, { table: true, format: undefined, locale: 'en-GB' } as RenderOptions);
  const table = below.d.nextElementSibling!.querySelector('table')!;
  expect([...table.querySelectorAll('thead th')].map((e) => e.textContent)).toEqual(['', 'Sales', 'Goal']);
  expect(table.querySelector('tbody th')!.getAttribute('scope')).toBe('row');
  expect(table.querySelector('tbody td')!.textContent).toBe('10');
  expect(below.c.toSVG()).not.toContain('<table');
  below.c.refresh({ ...sales, format: { currency: 'EUR' } });
  expect(below.d.nextElementSibling!.querySelector('tbody td')!.textContent).toMatch(/10.*€|€.*10/);
  below.c.destroy();
  expect(document.querySelector('.nervure-table')).toBeNull();

  const beside = make(sales, { table: 'beside' });
  expect(beside.d.querySelector('.nervure-table')).not.toBeNull();
  expect(beside.c.svg.getAttribute('viewBox')).toBe('0 0 360 300');

  const toggle = make(sales, { table: 'toggle' });
  const panel = toggle.d.querySelector<HTMLElement>('.nervure-table-panel')!;
  expect(panel.hidden).toBe(true);
  const button = [...toggle.d.querySelectorAll('button')].find((b) => b.textContent === 'Table')!;
  button.click();
  expect(panel.hidden).toBe(false);
  expect(toggle.c.svg.style.display).toBe('none');
  expect(button.textContent).toBe('Chart');
  button.click();
  expect(panel.hidden).toBe(true);
});

it('links the cursors of the charts of a group, by name or by date', () => {
  const a = make(sales, { sync: 'g' });
  const b = make({ ...sales, categories: ['Mar', 'Feb', 'Jan'] }, { sync: 'g' });
  const other = make(sales, { sync: 'elsewhere' });
  const guide = (c: typeof a) => c.c.svg.querySelector('[data-part="guide"]')!;
  a.c.svg
    .querySelector('[data-part="hover"]')!
    .dispatchEvent(new MouseEvent('pointermove', { clientX: 500, clientY: 100 }));
  expect(tip(a.d).textContent).toContain('Mar');
  expect(guide(b).getAttribute('visibility')).toBe('visible');
  expect(tip(b.d).textContent).toContain('Mar');
  expect(Number(guide(b).getAttribute('x1'))).toBeLessThan(Number(guide(a).getAttribute('x1')));
  expect(guide(other).getAttribute('visibility')).toBe('hidden');
  a.c.svg.querySelector('[data-part="hover"]')!.dispatchEvent(new MouseEvent('pointerleave'));
  expect(guide(b).getAttribute('visibility')).toBe('hidden');

  // dates: the nearest one in a chart of other dates, and an x value in a scatter
  const days = {
    type: 'xy',
    categories: ['2024-01-01', '2024-01-02', '2024-01-03'],
    series: [{ name: 'A', data: [1, 2, 3] }],
  } as ChartSpec;
  const t1 = make(days, { sync: 't' });
  const t2 = make({ ...days, categories: ['2024-01-01T00:00', '2024-01-03T06:00'] } as ChartSpec, {
    sync: 't',
    locale: 'en-GB',
  });
  t1.c.svg
    .querySelector('[data-part="hover"]')!
    .dispatchEvent(new MouseEvent('pointermove', { clientX: 590, clientY: 100 }));
  expect(tip(t2.d).textContent).toContain('3 Jan');
  // destroyed charts leave the group
  b.c.destroy();
  expect(() =>
    a.c.svg
      .querySelector('[data-part="hover"]')!
      .dispatchEvent(new MouseEvent('pointermove', { clientX: 100, clientY: 100 })),
  ).not.toThrow();
});

it('zooms the charts of a group together, and links a dashboard', () => {
  const zoomed = {
    ...sales,
    zoom: true,
    categories: ['a', 'b', 'c', 'd', 'e'],
    series: [{ name: 'S', data: [1, 2, 3, 4, 5] }],
  } as ChartSpec;
  const a = make(zoomed, { sync: 'z', syncZoom: true });
  const b = make(zoomed, { sync: 'z', syncZoom: true });
  a.c.zoom(1, 3);
  const names = (c: typeof a) => c.c.svg.querySelectorAll('[data-part="series"] circle').length;
  expect(names(b)).toBe(3);
  a.c.resetZoom();
  expect(names(b)).toBe(5);

  const d = host();
  const board = createDashboard(d, {
    sync: true,
    animation: false,
    items: [
      { id: 'one', spec: sales },
      { id: 'two', spec: sales },
    ],
  });
  board
    .chart('one')!
    .svg.querySelector('[data-part="hover"]')!
    .dispatchEvent(new MouseEvent('pointermove', { clientX: 300, clientY: 100 }));
  expect(board.chart('two')!.svg.querySelector('[data-part="guide"]')!.getAttribute('visibility')).toBe('visible');
  board.destroy();
});
