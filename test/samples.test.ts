import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import '../src/3d.ts';
import '../src/themes.ts';
import { sample, samples } from '../src/samples.ts';

const at = (w: number, h: number) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});

describe('every chart', () => {
  for (const kind of Object.keys(samples))
    it(`${kind}: finite numbers at any size, a text and a table`, () => {
      for (const [w, h] of [
        [640, 360],
        [300, 220],
        [90, 60],
      ])
        for (const seed of [1, 2, 3]) {
          const c = createChart(at(w, h), sample(kind, seed), { animation: false });
          expect(c.svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
          expect(c.svg.outerHTML).not.toMatch(/(width|height|r|rx|ry)="-/);
          expect(c.svg.getAttribute('aria-label')).toBeTruthy();
          expect(c.toCSV()).toMatch(/\r\n/);
          expect(c.toCSV()).not.toMatch(/NaN|undefined/);
          c.destroy();
        }
    });
  it('a seed always gives the same data', () => {
    expect(sample('line', 7)).toEqual(sample('line', 7));
    expect(sample('line', 7)).not.toEqual(sample('line', 8));
    expect(() => sample('nope')).toThrow(/nope/);
  });
});
