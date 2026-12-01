import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createChart } from '../src/index.ts';
import type { ScatterPoint, ScatterSpec } from '../src/types.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 640 }, clientHeight: { value: 360 } });
  document.body.appendChild(d);
  return d;
};
// jsdom has no canvas: a pretend one counts what is painted.
let arcs = 0;
beforeEach(() => {
  arcs = 0;
  const context = {
    setTransform() {},
    beginPath() {},
    moveTo() {},
    arc() {
      arcs++;
    },
    fill() {},
    stroke() {},
    measureText: (t: string) => ({ width: t.length * 6 }),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAAA');
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const points = (n: number): ScatterPoint[] =>
  Array.from({ length: n }, (_, i) => ({ x: i % 101, y: (i * 37) % 97, label: `P${i}`, id: `p${i}`, radius: 2 }));
const spec = (n: number, o: Partial<ScatterSpec> = {}): ScatterSpec => ({ type: 'scatter', data: points(n), ...o });
const draw = (s: ScatterSpec) => createChart(host(), s, { animation: false });

describe('dense scatter', () => {
  it('paints many points on a canvas, and keeps axes and legend in SVG', () => {
    const c = draw(spec(5000));
    expect(c.svg.querySelector('[data-part="canvas"] canvas')).not.toBeNull();
    expect(c.svg.querySelectorAll('[data-part="series"] circle')).toHaveLength(0);
    expect(c.svg.querySelectorAll('[data-part="axes"] text').length).toBeGreaterThan(2);
    expect(arcs).toBe(5000);
  });
  it('follows the choice of the spec', () => {
    expect(draw(spec(5000, { render: 'svg' })).svg.querySelectorAll('circle')).toHaveLength(5000);
    expect(draw(spec(10, { render: 'canvas' })).svg.querySelector('canvas')).not.toBeNull();
    expect(draw(spec(10)).svg.querySelector('canvas')).toBeNull();
  });
  it('finds the point under the pointer, for the tooltip and the click', () => {
    const where = draw(spec(4000, { render: 'svg' })).svg.querySelectorAll('circle')[1234];
    const [x, y] = ['cx', 'cy'].map((k) => Number(where.getAttribute(k)));
    const onPointClick = vi.fn();
    const c = draw(spec(4000, { onPointClick }));
    const zone = c.svg.querySelector('[data-part="hover"] rect')!;
    zone.dispatchEvent(new MouseEvent('pointermove', { clientX: x + 1, clientY: y - 1 }));
    expect(c.svg.parentElement!.querySelector('.nervure-tooltip')!.textContent).toContain('P1234');
    const ring = c.svg.querySelector('[data-part="hover"] circle')!;
    expect(ring.getAttribute('cx')).toBe(String(x));
    zone.dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y }));
    expect((onPointClick.mock.calls[0][0] as ScatterPoint).label).toBe('P1234');
  });
  it('exports the canvas as a picture', () => {
    const c = draw(spec(5000));
    const svg = c.toSVG();
    expect(svg).toContain('<image');
    expect(svg).toContain('data:image/png;base64,AAAA');
    expect(svg).not.toMatch(/foreignObject|<canvas/);
    expect(c.toSVG({ figma: true })).toContain('xlink:href="data:image/png');
  });
});

describe('exports', () => {
  it('writes Markdown and offers it in the menu with Figma', () => {
    const c = createChart(
      host(),
      { type: 'pie', title: 'Share', data: [{ name: 'A', value: 1 }] },
      { animation: false, toolbar: { formats: ['svg', 'md', 'figma'] } },
    );
    expect(c.toMarkdown()).toBe('## Share\n\n| Name | Value |\n| --- | ---: |\n| A | 1 |');
    const items = [...document.querySelectorAll('.nervure-toolbar-item')].map((e) => e.textContent);
    expect(items).toEqual(['SVG', 'Markdown', 'Figma']);
  });
  it('makes a Figma SVG with plain colours and named layers', () => {
    const c = createChart(
      host(),
      {
        type: 'xy',
        categories: ['A', 'B'],
        legend: true,
        series: [{ name: 'Sales', kind: 'bar', data: [1, 2], color: 'var(--brand, #123456)' }],
      },
      { animation: false },
    );
    const svg = c.toSVG({ figma: true });
    expect(svg).toContain('#123456');
    expect(svg).not.toMatch(/var\(|currentColor|style="/);
    expect(svg).toMatch(/data-name="axes"/);
    expect(svg).toMatch(/data-name="legend-item Sales"/);
    expect(c.toSVG()).toContain('var(--brand');
  });
  it('puts the Figma SVG on the clipboard', async () => {
    const write = vi.fn(() => Promise.reject(new Error('no SVG here')));
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { write, writeText }, configurable: true });
    vi.stubGlobal(
      'ClipboardItem',
      class {
        items: object;
        constructor(items: object) {
          this.items = items;
        }
      },
    );
    const c = createChart(host(), { type: 'pie', data: [{ name: 'A', value: 1 }] }, { animation: false });
    await c.copyForFigma();
    expect(write).toHaveBeenCalled();
    expect(writeText.mock.calls[0]).toEqual([expect.stringMatching(/^<svg/)]);
    vi.unstubAllGlobals();
  });
});
