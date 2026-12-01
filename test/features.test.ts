import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { boxStats, createChart, logDomain, registerChart, svgEl } from '../src/index.ts';
import type { ChartSpec, RenderOptions } from '../src/types.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 640 }, clientHeight: { value: 320 } });
  document.body.appendChild(d);
  return d;
};
const make = (spec: ChartSpec, o: RenderOptions = { animation: false }) => createChart(host(), spec, o);
const bars: ChartSpec = {
  type: 'xy',
  legend: true,
  categories: ['a', 'b', 'c', 'd'],
  series: [
    { name: 'x', kind: 'bar', data: [1, 2, 3, 4] },
    { name: 'y', data: [4, 3, 2, 1] },
  ],
};
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const log: ChartSpec = {
  type: 'xy',
  categories: ['a', 'b', 'c'],
  axes: [{ scale: 'log' }],
  series: [
    { name: 's', data: [1, 0, 1000] },
    { name: 'b', kind: 'bar', data: [10, -4, 100] },
  ],
};
describe('engine', () => {
  it('draws a log axis', () => {
    expect(make(log).svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
  });
  it('finds quartiles and outliers', () => {
    expect(boxStats([1, 2, 3, 4, 100])).toEqual({ min: 1, q1: 2, median: 3, q3: 4, max: 4, outliers: [100] });
  });
  it('rounds a log domain to powers of ten', () => {
    expect(logDomain([3, 450, -1, 0]).ticks).toEqual([1, 10, 100, 1000]);
    expect(logDomain([]).max).toBeGreaterThan(1);
  });
  it('accepts a chart type from outside, and refuses an unknown one', () => {
    registerChart<ChartSpec>('custom:dot', {
      draw: (c) => {
        svgEl('circle', { r: c.w / 10 }, c.svg);
      },
      describe: () => 'dot',
      table: () => [['x']],
    });
    expect(make({ type: 'custom:dot' }).svg.querySelector('circle')?.getAttribute('r')).toBe('64');
    expect(() => make({ type: 'custom:nope' })).toThrow(/unknown chart type/);
  });
});

describe('animation', () => {
  const animate = vi.fn();
  const proto = Element.prototype as unknown as Record<string, unknown>;
  beforeEach(() => {
    animate.mockClear();
    proto.animate = animate;
  });
  afterEach(() => {
    delete proto.animate;
  });
  it('is off when asked', () => {
    make(bars, { animation: false });
    make(bars, { animate: false });
    expect(animate).not.toHaveBeenCalled();
  });
  it('follows speed, delay, stagger, easing and effect', () => {
    make(bars, { animation: { duration: 400, speed: 2, delay: 50, stagger: false, easing: 'linear', effect: 'fade' } });
    expect(animate).toHaveBeenCalled();
    for (const [frames, timing] of animate.mock.calls) {
      expect(frames).toEqual([{ opacity: 0 }, { opacity: 1 }]);
      expect(timing).toMatchObject({ duration: 200, delay: 50, easing: 'linear' });
    }
  });
  it('waits for play()', () => {
    const c = make(bars, { animation: { start: 'manual' } });
    expect(animate).not.toHaveBeenCalled();
    expect(c.svg.style.visibility).toBe('hidden');
    c.play();
    expect(animate).toHaveBeenCalled();
    expect(c.svg.style.visibility).toBe('');
  });
  it('waits to be seen', () => {
    let seen: (e: { isIntersecting: boolean }[]) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(f: typeof seen) {
          seen = f;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    make(bars, { animation: { start: 'visible' } });
    expect(animate).not.toHaveBeenCalled();
    seen([{ isIntersecting: true }]);
    expect(animate).toHaveBeenCalled();
    expect(disconnect).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it('does not move again on refresh, resize or colour change', () => {
    const c = make(bars, {});
    animate.mockClear();
    c.refresh(bars);
    c.resize();
    c.setColor('x', '#000');
    expect(animate).not.toHaveBeenCalled();
    c.update(bars);
    expect(animate).toHaveBeenCalled();
  });
});

describe('reading a chart', () => {
  it('the legend hides a series', () => {
    const c = make(bars);
    const item = () => c.svg.querySelector('[data-part="legend-item"][data-series="x"]')!;
    item().dispatchEvent(new MouseEvent('click'));
    expect(c.svg.querySelectorAll('path[data-series="x"]')).toHaveLength(0);
    expect(item().getAttribute('aria-pressed')).toBe('false');
    c.toggle('x');
    expect(c.svg.querySelectorAll('path[data-series="x"]')).toHaveLength(4);
  });
  it('zooms on some categories', () => {
    const c = make({ ...bars, zoom: true });
    c.zoom(1, 2);
    expect(c.svg.querySelectorAll('path[data-series="x"]')).toHaveLength(2);
    c.resetZoom();
    expect(c.svg.querySelectorAll('path[data-series="x"]')).toHaveLength(4);
  });
});

describe('exports', () => {
  it('writes a title, a caption and a background in the file only', () => {
    const c = make(bars);
    const file = c.toSVG({
      title: 'Orders <b>',
      subtitle: 'All',
      caption: 'Source: me',
      background: '#fff',
      padding: 10,
    });
    expect(file).toContain('Orders &lt;b&gt;');
    expect(file).toContain('Source: me');
    expect(file).toContain('width="660"');
    expect(c.svg.outerHTML).not.toContain('Orders');
    expect(file).not.toContain('data-part="hover"');
  });
  it('makes a safe CSV', () => {
    const c = make({
      type: 'pie',
      data: [
        { name: '=cmd()', value: 1 },
        { name: 'a, "b"', value: -2 },
      ],
    });
    expect(c.toCSV().split('\r\n')).toEqual(['Name,Value', "'=cmd(),1", '"a, ""b""",-2']);
  });
  it('has a menu, reachable and closable', () => {
    const d = host();
    const c = createChart(d, bars, { animation: false, toolbar: { formats: ['svg', 'csv'], labels: { csv: 'Data' } } });
    const button = d.querySelector<HTMLButtonElement>('.nervure-toolbar-button')!;
    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect([...d.querySelectorAll('.nervure-toolbar-item')].map((x) => x.textContent)).toEqual(['SVG', 'Data']);
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(button.getAttribute('aria-expanded')).toBe('false');
    c.update(bars, { toolbar: false });
    expect(d.querySelector('.nervure-toolbar')).toBeNull();
    c.destroy();
    expect(d.children).toHaveLength(0);
  });
});

describe('themes', () => {
  it('reads the stylesheet, and the caller wins', () => {
    const d = host();
    d.style.setProperty('--nervure-label', '#123456');
    d.style.setProperty('--nervure-palette', '#010101, rgb(2, 2, 2)');
    const c = createChart(d, bars, { animation: false });
    const bar = () => c.svg.querySelector('path[data-series="x"]')!.getAttribute('fill');
    expect(c.svg.outerHTML).toContain('#123456');
    expect(bar()).toBe('#010101');
    c.update(bars, { theme: { palette: ['#999999'] } });
    expect(bar()).toBe('#999999');
  });
  it('knows dark', () => {
    expect(make(bars, { animation: false, theme: 'dark' }).svg.outerHTML).toContain('#d1d5db');
  });
});
