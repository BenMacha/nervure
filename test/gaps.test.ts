import { afterEach, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 600 }, clientHeight: { value: 300 } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});
const o = { animation: false } as const;

it('keeps the marks of a gauge on its band, and takes several', () => {
  const c = createChart(host(), { type: 'gauge', value: 107, max: 120, target: [100, 90] }, o);
  expect(c.svg.querySelectorAll('[data-part="target"]').length).toBe(2);
});
it('writes the shares of a pie without the format of its values', () => {
  const c = createChart(
    host(),
    {
      type: 'pie',
      format: { currency: 'EUR' },
      data: [
        { name: 'A', value: 1 },
        { name: 'B', value: 3 },
      ],
    },
    { ...o, locale: 'fr-FR' },
  );
  const t = c.svg.textContent ?? '';
  expect(t).toMatch(/25\s?%/);
  expect(t).not.toMatch(/€\s?%/);
});
it('draws a detail line and a target on progress bars', () => {
  const c = createChart(
    host(),
    { type: 'progress', data: [{ name: 'Sales', value: 70, target: 82, detail: 'expected 82 by now' }] },
    o,
  );
  expect(c.svg.textContent).toContain('expected 82 by now');
  expect(c.svg.querySelector('[data-part="target"]')).not.toBeNull();
});
it('shades zones behind the series', () => {
  const c = createChart(
    host(),
    {
      type: 'xy',
      categories: ['Jan', 'Feb', 'Mar', 'Apr'],
      series: [{ name: 'a', data: [1, 2, 3, 4] }],
      zones: [
        { from: 'Mar', to: 'Apr', label: 'Forecast' },
        { min: 1, max: 2 },
      ],
    },
    o,
  );
  const zones = c.svg.querySelector('[data-part="zones"]')!;
  expect(zones.querySelectorAll('rect').length).toBe(2);
  expect(
    zones.compareDocumentPosition(c.svg.querySelector('[data-part="series"]')!) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});
