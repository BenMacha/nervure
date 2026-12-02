import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import '../src/3d.ts';
import { load } from '../src/lazy.ts';
import { sample } from '../src/samples.ts';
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
const press = (e: Element, key: string) => e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
// the ids of gradients change from one drawing to the next
const marks = (svg: SVGSVGElement) => svg.querySelector('[data-part="series"]')!.innerHTML.replace(/nv\d+/g, 'id');
const KINDS = [
  'globe3d',
  'building3d',
  'treemap3d',
  'flow3d',
  'radar3d',
  'progress3d',
  'pictorial3d',
  'pictorial3d_cars',
  'candles3d',
  'timeline3d',
  'wall3d',
];

describe('3D family, second batch', () => {
  for (const kind of KINDS)
    it(`${kind}: finite at 640, 300 and 90 px, in three views, light and dark`, () => {
      for (const [w, h] of [
        [640, 360],
        [300, 220],
        [90, 60],
      ])
        for (const view of [undefined, { azimuth: 200, elevation: 70 }, { azimuth: -30, elevation: 5 }])
          for (const theme of ['light', 'dark'] as const) {
            const spec = { ...sample(kind, 4), view } as ChartSpec;
            const c = createChart(at(w, h), spec, { animation: false, theme });
            const out = c.svg.outerHTML;
            expect(out).not.toMatch(/NaN|Infinity|undefined/);
            expect(out).not.toMatch(/(width|height|r|rx|ry)="-/);
            expect(c.svg.querySelectorAll('[data-part="series"] path').length).toBeGreaterThan(0);
            c.destroy();
          }
    });

  for (const kind of KINDS)
    it(`${kind}: every mark is read with the keyboard, and the exports hold the data`, () => {
      const d = at();
      const c = createChart(d, sample(kind, 5), { animation: false });
      const read = new Set<string>();
      for (let i = 0; i < 400; i++) {
        press(c.svg, 'ArrowRight');
        read.add(d.querySelector('[aria-live]')!.textContent ?? '');
      }
      expect(read.size).toBeGreaterThan(1);
      expect(d.querySelector('.nervure-tooltip')!.textContent).not.toBe('');
      expect(c.toCSV().split('\r\n').length).toBeGreaterThan(2);
      expect(c.toMarkdown()).toMatch(/\|/);
      expect(c.toSVG()).toMatch(/^<svg/);
      c.destroy();
    });

  for (const kind of KINDS)
    it(`${kind}: turns with the arrow keys of its button, and Enter goes back`, () => {
      const d = at();
      const c = createChart(d, { ...sample(kind, 1), rotate: true } as ChartSpec, { animation: false });
      const first = marks(c.svg);
      const button = () => c.svg.querySelector<SVGGElement>('[data-part="turn"]')!;
      press(button(), 'ArrowLeft');
      press(button(), 'ArrowUp');
      expect(marks(c.svg)).not.toBe(first);
      press(button(), 'Enter');
      expect(marks(c.svg)).toBe(first);
      c.destroy();
    });

  it('draws empty and broken data without failing', () => {
    const broken = [
      { type: 'globe3d', data: [{ name: 'A', lon: NaN, lat: 0, value: 3 }] },
      { type: 'globe3d', data: [{ name: 'A', lon: 10, lat: 20, value: 0 }] },
      { type: 'building3d', data: [{ name: 'A', value: null }] },
      { type: 'treemap3d', data: [{ name: 'A', value: -2 }] },
      { type: 'flow3d', links: [{ source: 'A', target: 'A', value: 3 }] },
      {
        type: 'flow3d',
        links: [
          { source: 'A', target: 'B', value: 3 },
          { source: 'B', target: 'A', value: 2 },
        ],
      },
      { type: 'radar3d', axes: ['A', 'B'], series: [{ name: 'S', data: [1, 2] }] },
      { type: 'radar3d', axes: ['A', 'B', 'C'], series: [{ name: 'S', data: [0, null, 0] }] },
      { type: 'progress3d', data: [{ name: 'A', value: 0 }] },
      { type: 'pictorial3d', data: [{ name: 'A', value: 0 }] },
      { type: 'pictorial3d', data: [{ name: 'A', value: 1e9 }], icon: 'tree' },
      { type: 'candles3d', data: [{ label: 'A', open: 2, high: 2, low: 2, close: 2 }] },
      { type: 'timeline3d', events: [{ label: 'A', date: 'never' }, { label: 'B' }] },
      { type: 'timeline3d', events: [{ label: 'A', date: 2020 }] },
      { type: 'wall3d', data: [{ date: 'no', value: 2 }] },
      { type: 'wall3d', data: [{ date: '2026-05-01', value: 2 }] },
    ];
    for (const spec of broken)
      for (const [w, h] of [
        [640, 360],
        [90, 60],
      ]) {
        const c = createChart(at(w, h), spec as unknown as ChartSpec, { animation: false });
        expect(c.svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
        c.destroy();
      }
    for (const type of KINDS) {
      const empty = { type: sample(type).type, data: [], links: [], axes: [], series: [], events: [] };
      const c = createChart(at(), empty as unknown as ChartSpec, { animation: false });
      expect(c.svg.outerHTML).not.toMatch(/NaN|undefined/);
      c.destroy();
    }
  });

  it('hides a series or an item from the legend', () => {
    for (const [kind, name] of [
      ['radar3d', '2025'],
      ['treemap3d', null],
    ] as const) {
      const spec = { ...sample(kind, 1), legend: true } as ChartSpec;
      const c = createChart(at(), spec, { animation: false });
      const before = c.svg.querySelectorAll('[data-part="series"] path').length;
      const hide = name ?? c.svg.querySelector('[data-part="legend-item"]')!.getAttribute('data-series')!;
      c.toggle(hide, false);
      expect(c.svg.querySelectorAll('[data-part="series"] path').length).toBeLessThan(before);
      c.destroy();
    }
  });

  it('counts icons, places events by date and stacks floors from the ground', () => {
    const c = createChart(
      at(),
      { type: 'pictorial3d', unit: 5, data: [{ name: 'A', value: 12 }] },
      {
        animation: false,
      },
    );
    expect(c.svg.querySelectorAll('[data-part="series"] g[data-series="A"]').length).toBe(3);
    expect(c.svg.textContent).toMatch(/1 icon = 5/);
    c.destroy();
    const t = createChart(
      at(),
      {
        type: 'timeline3d',
        events: [
          { label: 'Late', date: '2026-06-01' },
          { label: 'Early', date: '2026-01-01' },
        ],
      },
      { animation: false },
    );
    press(t.svg, 'ArrowRight');
    expect(t.svg.parentElement!.querySelector('[aria-live]')!.textContent).toMatch(/Early/);
    t.destroy();
    const b = createChart(
      at(),
      {
        type: 'building3d',
        data: [
          { name: 'Ground', value: 1 },
          { name: 'Top', value: 9 },
        ],
      },
      { animation: false },
    );
    const floors = [...b.svg.querySelectorAll('[data-part="series"] > g[data-series]')].map((g) =>
      g.getAttribute('data-series'),
    );
    expect(floors).toEqual(['Ground', 'Top']);
    b.destroy();
  });

  it('is fetched by the lazy loader', async () => {
    await load(...KINDS.map((k) => sample(k).type));
    const c = createChart(at(), sample('wall3d', 1), { animation: false });
    expect(c.svg.getAttribute('data-type')).toBe('wall3d');
    c.destroy();
  });
});
