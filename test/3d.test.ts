import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { types3d } from '../src/3d.ts';
import { load } from '../src/lazy.ts';
import { sample, samples } from '../src/samples.ts';
import type { ChartSpec } from '../src/types.ts';

const at = (w = 640, h = 360) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});
const kinds = Object.keys(samples).filter((k) => types3d.includes(sample(k).type));
const press = (e: Element, key: string) => e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
const marks = (svg: SVGSVGElement) => svg.querySelector('[data-part="series"]')!.innerHTML;

describe('3D family', () => {
  it('has a sample for every type', () => {
    expect(types3d.length).toBeGreaterThanOrEqual(20);
    for (const type of types3d) expect(kinds.some((k) => sample(k).type === type)).toBe(true);
  });

  for (const kind of kinds)
    it(`${kind}: finite at 640, 300 and 90 px, turned, in a dark theme`, () => {
      for (const [w, h] of [
        [640, 360],
        [300, 220],
        [90, 60],
      ])
        for (const view of [undefined, { azimuth: 200, elevation: 70 }, { azimuth: -30, elevation: 5 }]) {
          const spec = { ...sample(kind, 2), view } as ChartSpec;
          const c = createChart(at(w, h), spec, { animation: false, theme: w === 300 ? 'dark' : 'light' });
          const out = c.svg.outerHTML;
          expect(out).not.toMatch(/NaN|Infinity|undefined/);
          expect(out).not.toMatch(/(width|height|r|rx|ry)="-/);
          expect(c.svg.querySelectorAll('[data-part="series"] *').length).toBeGreaterThan(0);
          c.destroy();
        }
    });

  for (const kind of kinds)
    it(`${kind}: every mark is read with the keyboard, and the exports hold the data`, () => {
      const d = at();
      const c = createChart(d, sample(kind, 3), { animation: false });
      press(c.svg, 'ArrowRight');
      const said = d.querySelector('[aria-live]')!.textContent;
      expect(said).toBeTruthy();
      expect(d.querySelector('.nervure-tooltip')!.textContent).not.toBe('');
      expect(c.toCSV().split('\r\n').length).toBeGreaterThan(2);
      expect(c.toMarkdown()).toMatch(/\|/);
      expect(c.toSVG()).toMatch(/^<svg/);
      c.destroy();
    });

  it('turns with the arrow keys of its button, and Enter goes back', () => {
    const d = at();
    const c = createChart(d, { ...sample('columns3d', 1), rotate: true } as ChartSpec, { animation: false });
    const first = marks(c.svg);
    const button = () => c.svg.querySelector<SVGGElement>('[data-part="turn"]')!;
    expect(button().getAttribute('role')).toBe('button');
    press(button(), 'ArrowLeft');
    expect(marks(c.svg)).not.toBe(first);
    expect(button().getAttribute('aria-label')).toMatch(/43°/);
    press(button(), 'ArrowUp');
    expect(button().getAttribute('aria-label')).toMatch(/25° high/);
    press(button(), 'Enter');
    expect(marks(c.svg)).toBe(first);
    c.destroy();
  });

  it('turns when dragged, and not without rotate', async () => {
    for (const rotate of [true, false]) {
      const d = at();
      const c = createChart(d, { ...sample('pie3d', 1), rotate } as ChartSpec, { animation: false });
      const first = marks(c.svg);
      const chart = c.svg.querySelector('[data-part="chart"]')!;
      chart.dispatchEvent(new MouseEvent('pointerdown', { clientX: 100, clientY: 100, bubbles: true }));
      window.dispatchEvent(new MouseEvent('pointermove', { clientX: 160, clientY: 120 }));
      window.dispatchEvent(new MouseEvent('pointerup', {}));
      await new Promise((r) => setTimeout(r, 40)); // the next frame draws it
      if (rotate) expect(marks(c.svg)).not.toBe(first);
      else expect(marks(c.svg)).toBe(first);
      expect(!!c.svg.querySelector('[data-part="turn"]')).toBe(rotate);
      c.destroy();
    }
  });

  it('hides a series from the legend, and draws empty data without failing', () => {
    const d = at();
    const c = createChart(d, sample('stacked3d', 1), { animation: false });
    const before = c.svg.querySelectorAll('[data-part="series"] path').length;
    c.toggle('Bread', false);
    expect(c.svg.querySelectorAll('[data-part="series"] path').length).toBeLessThan(before);
    c.destroy();
    for (const type of types3d) {
      const empty = {
        type,
        data: [],
        series: [],
        categories: [],
        z: [],
        values: {},
        geo: { type: 'FeatureCollection', features: [] },
      };
      const e = createChart(at(), empty as unknown as ChartSpec, { animation: false });
      expect(e.svg.outerHTML).not.toMatch(/NaN|undefined/);
      e.destroy();
    }
  });

  it('is fetched by the lazy loader', async () => {
    await load(...types3d);
    const c = createChart(at(), sample('funnel3d', 1), { animation: false });
    expect(c.svg.getAttribute('data-type')).toBe('funnel3d');
    c.destroy();
  });
});
