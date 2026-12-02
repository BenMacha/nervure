import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { typesThemes } from '../src/themes.ts';
import { chartsEnergy } from '../src/charts/themes/energy/index.ts';
import { load } from '../src/lazy.ts';
import { sample, samples } from '../src/samples.ts';
import type { ChartSpec } from '../src/types.ts';
import { tendency } from '../src/charts/themes/energy/barometer.ts';
import { eachFor } from '../src/charts/themes/energy/species.ts';
import { inPeak } from '../src/charts/themes/energy/loadcurve.ts';
import { available } from '../src/charts/themes/energy/reactorfleet.ts';
import { compass } from '../src/charts/themes/energy/kit.ts';

const at = (w = 640, h = 360) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});
const energy = Object.keys(chartsEnergy);
const kinds = Object.keys(samples).filter((k) => energy.includes(sample(k).type));
const press = (e: Element, key: string) => e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

describe('weather, nature and energy charts', () => {
  it('are in the themes entry, with a sample each', () => {
    expect(energy.length).toBe(21);
    for (const type of energy) {
      expect(typesThemes).toContain(type);
      expect(kinds.some((k) => sample(k).type === type)).toBe(true);
    }
  });

  for (const kind of kinds)
    it(`${kind}: finite at 640, 300 and 90 px, light and dark`, () => {
      for (const [w, h] of [
        [640, 360],
        [300, 220],
        [90, 60],
      ])
        for (const seed of [1, 2, 3]) {
          const c = createChart(at(w, h), sample(kind, seed), {
            animation: false,
            theme: w === 300 ? 'dark' : 'light',
          });
          const out = c.svg.outerHTML;
          expect(out).not.toMatch(/NaN|Infinity|undefined/);
          expect(out).not.toMatch(/(width|height|r|rx|ry|stroke-width)="-/);
          expect(c.svg.querySelectorAll('[data-part="series"] *').length).toBeGreaterThan(0);
          c.destroy();
        }
    });

  for (const kind of kinds)
    it(`${kind}: every mark is read with the keyboard, and the exports hold the data`, () => {
      const d = at();
      const c = createChart(d, sample(kind, 3), { animation: false });
      press(c.svg, 'ArrowRight');
      expect(d.querySelector('[aria-live]')!.textContent).toBeTruthy();
      expect(d.querySelector('.nervure-tooltip')!.textContent).not.toBe('');
      expect(c.toCSV().split('\r\n').length).toBeGreaterThan(2);
      expect(c.toCSV()).not.toMatch(/NaN|undefined/);
      expect(c.toMarkdown()).toMatch(/\|/);
      expect(c.toSVG()).toMatch(/^<svg/);
      expect(c.svg.getAttribute('aria-label')).toBeTruthy();
      c.destroy();
    });

  it('draws nothing and throws nothing on empty data', () => {
    const empty: ChartSpec[] = [
      { type: 'meteogram', data: [] },
      { type: 'windrose', classes: [], data: [] },
      { type: 'sunpath', sunrise: 'x', sunset: '06:00' },
      { type: 'treerings', data: [] },
      { type: 'riverlevel', data: [] },
      { type: 'species', data: [] },
      { type: 'loadcurve', data: [] },
      { type: 'genmix', sources: [] },
      { type: 'plantboard', data: [] },
      { type: 'tariffclock', periods: [] },
      { type: 'reactorfleet', periods: [], data: [] },
      { type: 'crudespread', data: [] },
      { type: 'tankfarm', data: [] },
      { type: 'refinery', data: [] },
      { type: 'gasstorage', periods: [], data: [] },
      { type: 'degreedays', data: [] },
    ];
    for (const spec of empty) {
      const c = createChart(at(), spec, { animation: false });
      expect(c.svg.outerHTML).not.toMatch(/NaN|undefined/);
      c.destroy();
    }
  });

  it('reads the weather like weather services', () => {
    expect(tendency(0.4)).toBe('Steady');
    expect(tendency(2)).toBe('Rising slowly');
    expect(tendency(-5)).toBe('Falling');
    expect(tendency(-8)).toBe('Falling quickly');
    expect(compass(0)).toBe('N');
    expect(compass(225)).toBe('SW');
    expect(compass(-10)).toBe('N');
  });

  it('counts figures, peak hours and the power available', () => {
    expect(eachFor(180, 20)).toBe(10);
    expect(eachFor(7, 20)).toBe(1);
    expect(inPeak(7 * 60, [['06:00', '22:00']])).toBe(true);
    expect(inPeak(23 * 60, [['06:00', '22:00']])).toBe(false);
    expect(inPeak(23 * 60, [['22:00', '06:00']])).toBe(true);
    expect(
      available({
        type: 'reactorfleet',
        periods: ['a', 'b'],
        data: [
          { name: 'A', capacity: 1000, states: ['on', 'reduced'] },
          { name: 'B', capacity: 900, states: ['forced', 'on'] },
        ],
      }),
    ).toEqual([1000, 1400]);
  });

  it('marks the flood levels and the forecast of a river', () => {
    const c = createChart(at(), sample('riverlevel', 1), { animation: false });
    expect(c.svg.textContent).toContain('Flood warning');
    expect(c.svg.textContent).toContain('Forecast');
    c.destroy();
  });

  it('fetches a theme type without the themes entry', async () => {
    await load('gasstorage');
    const c = createChart(at(), sample('gasstorage', 1), { animation: false });
    expect(c.svg.getAttribute('data-type')).toBe('gasstorage');
    c.destroy();
  });
});
