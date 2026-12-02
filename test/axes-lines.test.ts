import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createChart } from '../src/index.ts';
import { easingOf, replay } from '../src/core/animation.ts';
import { axisDomain, niceDomain } from '../src/core/scale.ts';
import type { ChartSpec, RenderOptions, ScatterSpec, XYSpec } from '../src/types.ts';

const at = (w = 640, h = 300) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});
const still = { animation: false } as const;
const make = (spec: ChartSpec, o: RenderOptions = still, w?: number, h?: number) => createChart(at(w, h), spec, o);
/** Draws at 640, 300 and 90 px wide: no NaN, no negative size. */
const everySize = (spec: ChartSpec, o: RenderOptions = still) => {
  for (const [w, h] of [
    [640, 360],
    [300, 220],
    [90, 60],
  ]) {
    const c = make(spec, o, w, h);
    expect(c.svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
    expect(c.svg.outerHTML).not.toMatch(/(width|height|r|rx|ry)="-/);
    c.destroy();
  }
};
const ticks = (c: { svg: SVGSVGElement }) =>
  [...c.svg.querySelectorAll('[data-part="axes"] text')].map((t) => t.textContent);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const xy = (over: Partial<XYSpec> = {}): XYSpec => ({
  type: 'xy',
  categories: months,
  series: [{ name: 'Sales', data: [12, 14, 13, 17, 19, 22, 21, 24, 26, 25, 27, 30] }],
  ...over,
});

describe('axis options', () => {
  it('widens the range to suggestedMin and suggestedMax, never narrows it', () => {
    expect(axisDomain([20, 30], { suggestedMin: 0, suggestedMax: 100 }, 5)).toMatchObject({ min: 0, max: 100 });
    expect(axisDomain([-5, 130], { suggestedMin: 0, suggestedMax: 100 }, 5).min).toBeLessThan(0);
    expect(axisDomain([-5, 130], { suggestedMin: 0, suggestedMax: 100 }, 5).max).toBeGreaterThan(100);
  });
  it('takes a step and an approximate number of ticks', () => {
    expect(niceDomain([0, 100], { step: 25 }).ticks).toEqual([0, 25, 50, 75, 100]);
    expect(axisDomain([0, 100], { step: 10 }, 3).ticks).toHaveLength(11);
    expect(axisDomain([0, 100], { ticks: 3 }, 8).ticks).toEqual([0, 50, 100]);
    // a step too small for the range is ignored
    expect(niceDomain([0, 1e6], { step: 1 }).ticks.length).toBeLessThan(20);
  });
  it('keeps min, max and the log scale', () => {
    expect(axisDomain([3, 7], { min: 0, max: 10, suggestedMax: 50 }, 5)).toMatchObject({ min: 0, max: 10 });
    expect(axisDomain([3, 700], { scale: 'log' }, 5).ticks).toEqual([1, 10, 100, 1000]);
  });
  it('writes ticks with tickFormat, with their index', () => {
    const seen: number[] = [];
    const c = make(
      xy({
        axes: [
          {
            step: 10,
            min: 0,
            max: 30,
            tickFormat: (v, i) => {
              seen.push(i);
              return `${v} u`;
            },
          },
        ],
      }),
    );
    expect(ticks(c)).toEqual(expect.arrayContaining(['0 u', '10 u', '20 u', '30 u']));
    expect(seen).toContain(3);
  });
  it('draws the grid of each axis, dashed or coloured, or none', () => {
    const c = make(
      xy({
        series: [
          { name: 'a', data: [1, 2, 3] },
          { name: 'b', data: [100, 300, 200], axis: 1 },
        ],
        categories: ['x', 'y', 'z'],
        axes: [{ grid: false }, { side: 'right', grid: { dashed: true, color: '#c00' } }],
      }),
    );
    const lines = [...c.svg.querySelectorAll('[data-part="axes"] line')];
    expect(lines.some((l) => l.getAttribute('data-axis') === '0')).toBe(false);
    const second = lines.filter((l) => l.getAttribute('data-axis') === '1');
    expect(second.length).toBeGreaterThan(1);
    expect(second[0].getAttribute('stroke')).toBe('#c00');
    expect(second[0].getAttribute('stroke-dasharray')).toBe('4 4');
  });
  it('keeps the grid of the chart when the axis says nothing', () => {
    const lines = make(xy({ grid: 'dashed' })).svg.querySelectorAll('[data-part="axes"] line[data-axis="0"]');
    expect(lines.length).toBeGreaterThan(1);
    expect(lines[0].getAttribute('stroke-dasharray')).toBe('4 4');
    expect(make(xy({ grid: false })).svg.querySelectorAll('line[data-axis]')).toHaveLength(0);
  });
  it('draws every axis option at any size', () => {
    everySize(
      xy({
        axes: [{ suggestedMin: 0, suggestedMax: 50, step: 5, tickFormat: (v) => `${v}%`, grid: { color: '#888' } }],
      }),
    );
    everySize(xy({ axes: [{ ticks: 2, format: { currency: 'EUR' } }] }));
  });
});

const points = (): ScatterSpec['data'] => [
  { x: -40, y: 12, label: 'a' },
  { x: 25, y: -30, label: 'b' },
  { x: 60, y: 45, label: 'c' },
  { x: -10, y: -8, label: 'd' },
];
describe('scatter and bubble axes', () => {
  it('takes the options of each axis', () => {
    const c = make({
      type: 'scatter',
      data: points(),
      xAxis: { min: -100, max: 100, step: 50, tickFormat: (v) => `x${v}` },
      yAxis: { suggestedMax: 100, grid: false, title: 'Score' },
    });
    const t = ticks(c);
    expect(t).toEqual(expect.arrayContaining(['x-100', 'x-50', 'x0', 'x50', 'x100', 'Score']));
    expect(t.some((v) => v === '100')).toBe(true);
    // no horizontal grid line: every line left is vertical
    for (const l of c.svg.querySelectorAll('[data-part="axes"] line'))
      expect(l.getAttribute('x1')).toBe(l.getAttribute('x2'));
  });
  it('crosses the axes at zero with center', () => {
    const c = make({ type: 'scatter', data: points(), center: true, xLabel: 'Gain', yLabel: 'Risk' });
    const x = c.svg.querySelector('[data-part="x-axis"]')!;
    const y = c.svg.querySelector('[data-part="y-axis"]')!;
    expect(Number(x.getAttribute('y1'))).toBeGreaterThan(30);
    expect(Number(x.getAttribute('y1'))).toBeLessThan(270);
    expect(Number(y.getAttribute('x1'))).toBeGreaterThan(40);
    expect(Number(y.getAttribute('x1'))).toBeLessThan(600);
  });
  it('puts the crossing at the nearest end when zero is out of the range', () => {
    const c = make({
      type: 'scatter',
      data: [
        { x: 10, y: 10, label: 'a' },
        { x: 20, y: 30, label: 'b' },
      ],
      center: true,
      xAxis: { min: 5 },
    });
    expect(c.svg.querySelector('[data-part="y-axis"]')).not.toBeNull();
  });
  it('places points on a log axis and leaves out the ones it cannot place', () => {
    const c = make({
      type: 'scatter',
      render: 'svg',
      data: [
        { x: 1, y: 2, label: 'a' },
        { x: 100, y: 3, label: 'b' },
        { x: 0, y: 3, label: 'zero' },
      ],
      xAxis: { scale: 'log' },
    });
    expect(c.svg.querySelectorAll('[data-part="series"] circle')).toHaveLength(2);
  });
  it('draws at any size', () => {
    everySize({ type: 'scatter', data: points(), center: true, xAxis: { step: 20 }, yAxis: { ticks: 3 } });
    everySize({
      type: 'scatter',
      data: points().map((p, i) => ({ ...p, radius: 6 + i * 4 })),
      xAxis: { suggestedMin: -100, suggestedMax: 100, grid: { dashed: true } },
      yAxis: { format: { compact: true } },
    });
  });
});

describe('gaps', () => {
  const holes = (gaps?: 'break' | 'join' | 'zero', kind: 'line' | 'area' = 'line'): XYSpec =>
    xy({
      categories: ['a', 'b', 'c', 'd', 'e'],
      series: [{ name: 's', kind, gaps, data: [3, null, 5, null, 4] }],
    });
  const d = (spec: XYSpec) => make(spec).svg.querySelector('path[data-series="s"]')!.getAttribute('d')!;
  it('breaks the line at a gap by default', () => {
    expect(d(holes()).match(/M/g)).toHaveLength(3);
    expect(d(holes('break'))).toBe(d(holes()));
  });
  it('joins the points around a gap', () => {
    expect(d(holes('join')).match(/M/g)).toHaveLength(1);
    expect(d(holes('join')).match(/L/g)).toHaveLength(2);
  });
  it('draws a gap at zero, and keeps zero in the range', () => {
    const c = make(holes('zero'));
    expect(c.svg.querySelector('path[data-series="s"]')!.getAttribute('d')!.match(/L/g)).toHaveLength(4);
    expect(ticks(c)).toContain('0');
    // no dot on a value that is missing
    expect(c.svg.querySelectorAll('[data-part="series"] circle')).toHaveLength(3);
  });
  it('joins an area too', () => {
    const area = make(holes('join', 'area')).svg.querySelector('[data-part="series"] path')!.getAttribute('d')!;
    expect(area.match(/Z/g)).toHaveLength(1);
  });
  it('draws every mode at any size', () => {
    for (const g of ['break', 'join', 'zero'] as const) {
      everySize(holes(g));
      everySize(holes(g, 'area'));
    }
  });
});

describe('segments', () => {
  const forecast = (curve: 'linear' | 'smooth' | 'step' = 'linear', kind: 'line' | 'area' = 'line'): XYSpec =>
    xy({
      series: [
        {
          name: 'Sales',
          kind,
          curve,
          data: [12, 14, 13, 17, 19, 22, 21, 24, 26, 25, 27, 30],
          segments: [{ from: 9, dashed: true, color: '#999', opacity: 0.7, label: 'forecast' }],
        },
      ],
    });
  it('draws a stretch of the line another way, kept to its place by a clip', () => {
    const c = make(forecast());
    const base = c.svg.querySelector('path[data-series="Sales"]')!;
    const part = c.svg.querySelector('path[data-segment="9"]')!;
    expect(part.getAttribute('stroke-dasharray')).toBe('6 4');
    expect(part.getAttribute('stroke')).toBe('#999');
    expect(part.getAttribute('stroke-opacity')).toBe('0.7');
    expect(part.getAttribute('d')).toBe(base.getAttribute('d'));
    const clip = (e: Element) => c.svg.querySelector(`${e.getAttribute('clip-path')!.slice(4, -1)} rect`)!;
    const end = Number(clip(base).getAttribute('x')) + Number(clip(base).getAttribute('width'));
    expect(end).toBeCloseTo(Number(clip(part).getAttribute('x')));
  });
  it('colours the dots of the segment and says its label', () => {
    const c = make(forecast(), {});
    const dots = [...c.svg.querySelectorAll('[data-part="series"] circle')];
    // dashed stretch: no dots after index 9, as on a dashed line
    expect(dots).toHaveLength(9);
    make(
      xy({
        series: [{ name: 'S', data: [1, 2, 3], segments: [{ from: 1, to: 2, color: '#0a0' }] }],
        categories: ['a', 'b', 'c'],
      }),
    );
    const last = [...document.querySelectorAll('svg')].pop()!;
    expect([...last.querySelectorAll('circle')].map((e) => e.getAttribute('fill'))).toEqual([
      expect.any(String),
      '#0a0',
      '#0a0',
    ]);
  });
  it('reads the label of the segment with the keyboard', () => {
    const host = at();
    createChart(host, forecast(), still);
    const svg = host.querySelector('svg')!;
    svg.focus();
    svg.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    svg.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    const said = host.querySelector('[aria-live]')!.textContent;
    expect(said).toMatch(/Sales \(forecast\), Dec/);
  });
  it('works with every curve, with areas, at any size, and in the export', () => {
    for (const curve of ['linear', 'smooth', 'step'] as const) {
      everySize(forecast(curve));
      everySize(forecast(curve, 'area'));
    }
    const svg = make(forecast('smooth', 'area')).toSVG();
    expect(svg).toContain('clipPath');
    expect(svg).toContain('stroke-dasharray="6 4"');
  });
  it('follows a zoom: the segment keeps its categories', () => {
    const c = make({ ...forecast(), zoom: true });
    c.zoom(6, 11);
    expect(c.svg.querySelector('path[data-segment="9"]')).not.toBeNull();
    c.zoom(0, 4);
    expect(c.svg.querySelector('path[data-segment="9"]')).toBeNull();
  });
});

describe('animation options', () => {
  const animate = vi.fn<(frames: Keyframe[], timing: KeyframeAnimationOptions) => void>();
  const proto = Element.prototype as unknown as Record<string, unknown>;
  beforeEach(() => {
    animate.mockClear();
    proto.animate = animate;
  });
  afterEach(() => {
    delete proto.animate;
    vi.unstubAllGlobals();
  });
  it('names easings, bounce and elastic as linear() curves', () => {
    expect(easingOf('ease-in-out')).toBe('ease-in-out');
    expect(easingOf(undefined)).toBeUndefined();
    for (const e of ['bounce', 'elastic']) {
      const css = easingOf(e)!;
      expect(css).toMatch(/^linear\(0,.*,1\)$/);
      expect(css).not.toMatch(/NaN/);
    }
    make(xy(), { animation: { easing: 'bounce' } });
    expect(animate.mock.calls.every(([, t]) => String(t.easing).startsWith('linear('))).toBe(true);
  });
  it('falls back to its own easing when the browser refuses one', () => {
    animate.mockImplementationOnce(() => {
      throw new TypeError('bad easing');
    });
    make(xy(), { animation: { easing: 'elastic' } });
    expect(animate.mock.calls[1][1].easing).not.toMatch(/^linear\(/);
  });
  it('draws lines from left to right with line: draw', () => {
    const c = make(xy(), { animation: { line: 'draw' } });
    const g = c.svg.querySelector('[data-part="entrance"]')!;
    expect(g.getAttribute('clip-path')).toMatch(/^url\(#/);
    const pane = animate.mock.calls.find(([frames]) => String(frames[0].transform).startsWith('translateX'));
    expect(pane).toBeDefined();
    expect(pane![1].easing).toBe('linear');
    // the points are revealed by the window, not by their own animation
    expect(animate.mock.calls.some(([frames]) => 'strokeDashoffset' in frames[0])).toBe(false);
  });
  it('grows lines up from the axis with line: grow', () => {
    const c = make(xy({ series: [{ name: 'a', kind: 'area', data: [1, 3, 2] }], categories: ['x', 'y', 'z'] }), {
      animation: { line: 'grow' },
    });
    expect(c.svg.querySelector('[data-part="entrance"]')).not.toBeNull();
    expect(animate.mock.calls.some(([frames]) => frames[0].transform === 'scaleY(0)')).toBe(true);
  });
  it('keeps the drawing still when the reader asks for less motion, loop included', () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    const c = make(xy(), { animation: { line: 'draw', loop: true } });
    expect(animate).not.toHaveBeenCalled();
    expect(c.svg.querySelector('[data-part="entrance"]')).toBeNull();
  });
  it('plays again with loop, and stops on destroy', async () => {
    vi.useFakeTimers();
    proto.getAnimations = () => [];
    try {
      const c = make(xy(), { animation: { loop: true } });
      const first = animate.mock.calls.length;
      await vi.advanceTimersByTimeAsync(1000);
      expect(animate.mock.calls.length).toBeGreaterThan(first);
      c.destroy();
      const after = animate.mock.calls.length;
      await vi.advanceTimersByTimeAsync(5000);
      expect(animate.mock.calls.length).toBe(after);
    } finally {
      delete proto.getAnimations;
      vi.useRealTimers();
    }
  });
  it('replay waits for the movements and can be stopped', async () => {
    vi.useFakeTimers();
    try {
      let end: () => void = () => undefined;
      const finished = new Promise<void>((r) => (end = r));
      const root = { getAnimations: () => [{ effect: { getTiming: () => ({ iterations: 1 }) }, finished }] };
      const again = vi.fn();
      replay(root as unknown as Element, again, 100);
      await vi.advanceTimersByTimeAsync(500);
      expect(again).not.toHaveBeenCalled();
      end();
      await vi.advanceTimersByTimeAsync(150);
      expect(again).toHaveBeenCalledTimes(1);
      const stop = replay(root as unknown as Element, again, 100);
      stop();
      await vi.advanceTimersByTimeAsync(500);
      expect(again).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
  it('draws every line mode at any size', () => {
    for (const line of ['trace', 'grow', 'draw'] as const) {
      everySize(
        xy({
          series: [{ name: 'a', data: [1, null, 3, 2], segments: [{ from: 2, dashed: true }] }],
          categories: ['a', 'b', 'c', 'd'],
        }),
        {
          animation: { line, easing: 'elastic' },
        },
      );
    }
  });
});
