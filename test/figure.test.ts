import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { compareFigures, createChart, formatter } from '../src/index.ts';
import { count } from '../src/core/count.ts';
import { createFigure } from '../src/figure.ts';

const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');
const write = (o: Parameters<typeof formatter>[0], v: number, locale = 'en-US') => plain(formatter(o, locale)(v));
afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe('formats', () => {
  it('writes currencies in the language of the reader', () => {
    expect(write({ currency: 'EUR' }, 1234.5)).toBe('€1,234.50');
    expect(write({ currency: 'EUR' }, 1234.5, 'fr-FR')).toBe('1 234,50 €');
    expect(write({ currency: 'EUR' }, 1200)).toBe('€1,200');
  });
  it('writes percentages', () => {
    expect(write({ percent: true }, 64)).toBe('64%');
    expect(write({ percent: 'ratio', decimals: 1 }, 0.1234)).toBe('12.3%');
    expect(write({ percent: true, sign: true }, 5)).toBe('+5%');
  });
  it('is short from a threshold', () => {
    const o = { compact: true, letters: ['K', 'M', 'B'] };
    expect(write(o, 999)).toBe('999');
    expect(write(o, 1000)).toBe('1K');
    expect(write(o, 1250)).toBe('1.3K');
    expect(write(o, 3400000)).toBe('3.4M');
    expect(write(o, -2500)).toBe('-2.5K');
    expect(write(o, 999960)).toBe('1M');
    expect(write({ compact: 10000, letters: ['K'] }, 9000)).toBe('9,000');
    expect(write({ ...o, currency: 'EUR' }, 12000, 'fr-FR')).toBe('12K €');
    expect(write({ ...o, currency: 'USD' }, 12000)).toBe('$12K');
    expect(write({ compact: true }, 1500, 'fr-FR')).toBe('1,5 k');
  });
  it('adds units, and a dash for what is not a figure', () => {
    expect(write({ unit: 'kg', decimals: 1 }, 2)).toBe('2.0 kg');
    expect(write({ prefix: '~', suffix: '!' }, 2)).toBe('~2!');
    expect(write({}, NaN)).toBe('–');
  });
});

describe('comparisons', () => {
  const c = (value: number, reference: number, o = {}) =>
    compareFigures(value, { value: reference, ...o }, String, 'en-US');
  it('says up, down or the same, good or bad', () => {
    expect(c(120, 100)).toMatchObject({ direction: 'up', good: true, text: '20%' });
    expect(c(80, 100)).toMatchObject({ direction: 'down', good: false, text: '20%' });
    expect(c(5, 5)).toMatchObject({ direction: 'same', good: null });
    expect(c(80, 100, { lowerIsBetter: true }).good).toBe(true);
  });
  it('never divides by zero', () => {
    expect(c(5, 0).text).toBe('5');
    expect(c(5, 10, { show: 'both' }).text).toBe('50% (5)');
    expect(c(-5, -10)).toMatchObject({ direction: 'up', text: '50%' });
  });
});

describe('counting', () => {
  let frames: ((t: number) => void)[] = [];
  const run = (t: number) => {
    const f = frames;
    frames = [];
    f.forEach((x) => {
      x(t);
    });
  };
  beforeEach(() => {
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => frames.push(f));
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
  });
  it('rises, stays whole, and stops exactly', () => {
    const seen: number[] = [];
    count(0, 1000, 1000, (v) => seen.push(v));
    run(0);
    run(300);
    run(700);
    run(1000);
    run(2000);
    expect(seen[0]).toBe(0);
    expect(seen.at(-1)).toBe(1000);
    expect([...seen].sort((a, b) => a - b)).toEqual(seen);
    expect(seen.every(Number.isInteger)).toBe(true);
    expect(frames).toHaveLength(0);
  });
  it('can end at once', () => {
    let v = 0;
    const end = count(0, 12.5, 1000, (x) => {
      v = x;
    });
    end();
    expect(v).toBe(12.5);
    run(500);
    expect(v).toBe(12.5);
  });
  it('counts in a chart, and an export has the last figure', () => {
    const d = document.createElement('div');
    document.body.appendChild(d);
    const chart = createChart(d, { type: 'gauge', value: 64 }, { locale: 'en-US' });
    expect(d.textContent).toContain('0');
    expect(d.textContent).not.toContain('64');
    expect(chart.toSVG()).toContain('>64<');
    chart.update({ type: 'gauge', value: 20 }, { animation: false });
    expect(d.textContent).toContain('20');
    chart.destroy();
  });
  it('is a figure of the page, that says its end to screen readers', () => {
    const d = document.createElement('div');
    const f = createFigure(d, {
      value: 1840,
      label: 'Sales',
      format: { currency: 'EUR' },
      locale: 'en-US',
      compare: { value: 1600, label: 'last year' },
    });
    expect(f.element.getAttribute('aria-label')).toBe('Sales, €1,840, +15% last year');
    run(0);
    run(5000);
    expect(d.querySelector('.nervure-figure-value')!.textContent).toBe('€1,840');
    expect(d.querySelector<HTMLElement>('.nervure-delta')!.dataset.direction).toBe('up');
    f.update({ value: 900 });
    expect(d.querySelector('.nervure-figure-value')!.textContent).toBe('€1,840');
    run(6000);
    run(20000);
    expect(d.querySelector('.nervure-figure-value')!.textContent).toBe('€900');
    expect(d.querySelector<HTMLElement>('.nervure-delta')!.dataset.direction).toBe('down');
    f.destroy();
    expect(d.children).toHaveLength(0);
  });
  it('is an element', async () => {
    const e = document.createElement('nervure-figure');
    for (const [k, v] of Object.entries({
      value: '12500',
      currency: 'USD',
      compact: '1000',
      previous: '10000',
      'previous-label': 'May',
      locale: 'en-US',
      animation: 'none',
    }))
      e.setAttribute(k, v);
    document.body.appendChild(e);
    expect(e.textContent).toContain('$12.5K');
    expect(e.textContent).toContain('25%');
    e.setAttribute('value', '8000');
    await Promise.resolve();
    run(0);
    run(9000);
    expect(e.textContent).toContain('$8K');
    e.remove();
    expect(e.textContent).toBe('');
  });
});
