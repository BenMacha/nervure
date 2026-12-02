import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import '../src/3d.ts';
import { load } from '../src/lazy.ts';
import { sample, samples } from '../src/samples.ts';
import type { ChartSpec } from '../src/types.ts';

const types = [
  'bubbles3d',
  'area3d',
  'line3d',
  'histogram3d',
  'waterfall3d',
  'gauge3d',
  'cylinder3d',
  'cone3d',
  'polar3d',
  'heatmap3d',
];
const at = (w = 640, h = 360) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});
const kinds = Object.keys(samples).filter((k) => types.includes(sample(k).type));
const press = (e: Element, key: string) => e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
// the shaded balls take a new gradient at each drawing
const marks = (svg: SVGSVGElement) =>
  svg.querySelector('[data-part="series"]')!.innerHTML.replace(/url\(#nv\d+\)/g, '');

describe('3D family, second set', () => {
  it('has a sample for every type', () => {
    for (const type of types) expect(kinds.some((k) => sample(k).type === type)).toBe(true);
  });

  for (const kind of kinds)
    it(`${kind}: finite at 640, 300 and 90 px, from three views, in a dark theme`, () => {
      for (const [w, h] of [
        [640, 360],
        [300, 220],
        [90, 60],
      ])
        for (const view of [undefined, { azimuth: 200, elevation: 70 }, { azimuth: -30, elevation: 5 }])
          for (const theme of ['light', 'dark'] as const) {
            const spec = { ...sample(kind, 2), view } as ChartSpec;
            const c = createChart(at(w, h), spec, { animation: false, theme });
            const out = c.svg.outerHTML;
            expect(out).not.toMatch(/NaN|Infinity|undefined/);
            expect(out).not.toMatch(/(width|height|r|rx|ry|font-size)="-/);
            expect(c.svg.querySelectorAll('[data-part="series"] *').length).toBeGreaterThan(0);
            c.destroy();
          }
    });

  for (const kind of kinds)
    it(`${kind}: every mark is read with the keyboard, and the exports hold the data`, () => {
      const d = at();
      const c = createChart(d, sample(kind, 3), { animation: false });
      const seen = new Set<string>();
      for (let i = 0; i < 6; i++) {
        press(c.svg, 'ArrowRight');
        seen.add(d.querySelector('[aria-live]')!.textContent ?? '');
      }
      expect([...seen].filter(Boolean).length).toBeGreaterThan(kind === 'gauge3d' ? 0 : 3);
      expect(d.querySelector('.nervure-tooltip')!.textContent).not.toBe('');
      expect(c.toCSV().split('\r\n').length).toBeGreaterThan(2);
      expect(c.toMarkdown()).toMatch(/\|/);
      expect(c.toSVG()).toMatch(/^<svg/);
      c.destroy();
    });

  for (const type of types)
    it(`${type}: turns with the arrow keys of its button, Enter goes back`, () => {
      const kind = kinds.find((k) => sample(k).type === type)!;
      const d = at();
      const c = createChart(d, { ...sample(kind, 1), rotate: true } as ChartSpec, { animation: false });
      const first = marks(c.svg);
      const button = () => c.svg.querySelector<SVGGElement>('[data-part="turn"]')!;
      expect(button().getAttribute('role')).toBe('button');
      press(button(), 'ArrowLeft');
      expect(marks(c.svg)).not.toBe(first);
      press(button(), 'ArrowDown');
      press(button(), 'Enter');
      expect(marks(c.svg)).toBe(first);
      c.destroy();
    });

  it('a drag turns the bubbles', async () => {
    const d = at();
    const c = createChart(d, { ...sample('bubbles3d', 1), rotate: true } as ChartSpec, { animation: false });
    const first = marks(c.svg);
    const chart = c.svg.querySelector('[data-part="chart"]')!;
    chart.dispatchEvent(new MouseEvent('pointerdown', { clientX: 100, clientY: 100, bubbles: true }));
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 160, clientY: 120 }));
    window.dispatchEvent(new MouseEvent('pointerup', {}));
    await new Promise((r) => setTimeout(r, 40));
    expect(marks(c.svg)).not.toBe(first);
    c.destroy();
  });

  it('stacks the areas, and percent makes them 100 % high', () => {
    const spec = {
      type: 'area3d',
      stacked: true,
      percent: true,
      categories: ['A', 'B'],
      series: [
        { name: 'x', data: [1, 3] },
        { name: 'y', data: [3, 1] },
      ],
    } as ChartSpec;
    const c = createChart(at(), spec, { animation: false });
    expect(c.svg.querySelector('[data-part="axes"]')!.textContent).toMatch(/100 %/);
    c.toggle('x', false);
    expect(c.svg.querySelectorAll('[data-part="series"] [data-series="x"]').length).toBe(0);
    c.destroy();
  });

  it('gives the waterfall its running total, and the gauge its range', () => {
    const d = at();
    const c = createChart(d, sample('waterfall3d', 1), { animation: false });
    press(c.svg, 'ArrowRight');
    press(c.svg, 'ArrowRight');
    expect(d.querySelector('.nervure-tooltip')!.textContent).toMatch(/Running total/);
    c.destroy();
    const g = createChart(
      at(),
      { type: 'gauge3d', value: 140, min: 20, max: 120, unit: ' kW' },
      {
        animation: false,
      },
    );
    expect(g.svg.textContent).toMatch(/140 kW/);
    g.destroy();
  });

  it('fills the tanks to their own size, and sizes the cone by volume', () => {
    const d = at();
    const c = createChart(
      d,
      {
        type: 'cylinder3d',
        data: [
          { name: 'A', value: 50, max: 200 },
          { name: 'B', value: 10 },
        ],
        max: 40,
      },
      { animation: false },
    );
    expect(c.svg.textContent).toMatch(/25/);
    c.destroy();
    for (const sizing of ['volume', 'height', 'equal'])
      for (const apex of ['top', 'bottom']) {
        const k = createChart(
          at(),
          {
            type: 'cone3d',
            sizing,
            apex,
            data: [
              { name: 'A', value: 1 },
              { name: 'B', value: 7 },
            ],
          } as ChartSpec,
          {
            animation: false,
          },
        );
        expect(k.svg.outerHTML).not.toMatch(/NaN/);
        expect(k.svg.querySelectorAll('[data-series]').length).toBe(2);
        k.destroy();
      }
  });

  it('draws empty data without failing, and is fetched by the lazy loader', async () => {
    for (const type of types) {
      const e = createChart(
        at(),
        {
          type,
          data: [],
          series: [],
          categories: [],
          z: [],
          values: [],
          rows: [],
          columns: [],
        } as unknown as ChartSpec,
        {
          animation: false,
        },
      );
      expect(e.svg.outerHTML).not.toMatch(/NaN|Infinity/);
      e.destroy();
    }
    await load(...types);
    const c = createChart(at(), sample('polar3d', 1), { animation: false });
    expect(c.svg.getAttribute('data-type')).toBe('polar3d');
    c.destroy();
  });
});
