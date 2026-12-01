import { afterEach, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { thinIndexes } from '../src/charts/basic/xy/thin.ts';
import type { XYSpec } from '../src/types.ts';

afterEach(() => {
  document.body.replaceChildren();
});

const long = (n: number): XYSpec => ({
  type: 'xy',
  categories: Array.from({ length: n }, (_, i) => String(i)),
  series: [
    { name: 'a', data: Array.from({ length: n }, (_, i) => (i === 4321 ? 999 : i === 777 ? -999 : Math.sin(i / 50))) },
  ],
});

it('keeps the ends, the peaks and the dips', () => {
  const at = thinIndexes(long(10000), 200);
  expect(at.length).toBeLessThanOrEqual(200);
  expect(at[0]).toBe(0);
  expect(at.at(-1)).toBe(9999);
  expect(at).toContain(4321);
  expect(at).toContain(777);
});
it('leaves short series alone', () => {
  expect(thinIndexes(long(100), 200)).toEqual([]);
});
it('draws a thinned line with fewer points', () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 600 }, clientHeight: { value: 300 } });
  document.body.appendChild(d);
  const c = createChart(d, { ...long(10000), thin: 300 }, { animation: false });
  const path = c.svg.querySelector('[data-part="chart"] path[d*="L"]')!.getAttribute('d')!;
  expect(path.split('L').length).toBeLessThanOrEqual(300);
  expect(c.toCSV().split('\n').length).toBeGreaterThan(9000);
});
