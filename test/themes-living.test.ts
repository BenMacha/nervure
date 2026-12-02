import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { typesThemes } from '../src/themes.ts';
import { chartsLiving } from '../src/charts/themes/living/index.ts';
import { load } from '../src/lazy.ts';
import { sample, samples } from '../src/samples.ts';
import { schedule, payment } from '../src/charts/themes/living/amortization.ts';
import { ratioOf } from '../src/charts/themes/living/debtratio.ts';
import { supplyAt } from '../src/charts/themes/living/halving.ts';
import { growth } from '../src/charts/themes/living/compound.ts';
import { promos } from '../src/charts/themes/living/pricetrack.ts';
import { yieldOf } from '../src/charts/themes/living/yieldgrid.ts';
import { average } from '../src/charts/themes/living/ratings.ts';
import { cones } from '../src/charts/themes/living/volcone.ts';
import { capacities } from '../src/charts/themes/living/borrowing.ts';
import { wins } from '../src/charts/themes/living/specmatrix.ts';
import { energyOf } from '../src/charts/themes/living/evcharge.ts';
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
const living = Object.keys(chartsLiving);
const kinds = Object.keys(samples).filter((k) => living.includes(sample(k).type));
const press = (e: Element, key: string) => e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

describe('theme charts of everyday life', () => {
  it('are registered by nervure/themes, each with a sample', () => {
    expect(living.length).toBe(22);
    for (const type of living) {
      expect(typesThemes).toContain(type);
      expect(kinds.some((k) => sample(k).type === type)).toBe(true);
    }
  });

  for (const kind of kinds)
    it(`${kind}: finite at 640, 300 and 90 px, light and dark, still and moving`, () => {
      for (const [w, h, theme, animation] of [
        [640, 360, 'light', false],
        [300, 220, 'dark', true],
        [90, 60, 'light', false],
        [90, 90, 'dark', false],
      ] as const)
        for (const seed of [1, 2, 3]) {
          const c = createChart(at(w, h), sample(kind, seed), { animation, theme });
          const out = c.svg.outerHTML;
          expect(out).not.toMatch(/NaN|Infinity|undefined/);
          expect(out).not.toMatch(/(width|height|r|rx|ry)="-/);
          expect(c.svg.querySelectorAll('[data-part="series"] *').length).toBeGreaterThan(0);
          c.destroy();
        }
    });

  for (const kind of kinds)
    it(`${kind}: every mark is read with the keyboard, with a tooltip, and the exports hold the data`, () => {
      const d = at();
      const c = createChart(d, sample(kind, 3), { animation: false });
      press(c.svg, 'ArrowRight');
      expect(d.querySelector('[aria-live]')!.textContent).toBeTruthy();
      expect(d.querySelector('.nervure-tooltip')!.textContent).not.toBe('');
      expect(c.svg.getAttribute('aria-label')).toBeTruthy();
      expect(c.toCSV().split('\r\n').length).toBeGreaterThan(2);
      expect(c.toCSV()).not.toMatch(/NaN|undefined/);
      expect(c.toMarkdown()).toMatch(/\|/);
      expect(c.toSVG()).toMatch(/^<svg/);
      c.destroy();
    });

  it('draw empty specs without failing', () => {
    for (const type of living) {
      const empty = {
        type,
        data: [],
        lines: [],
        hours: [],
        events: [],
        floors: [],
        charges: [],
        rates: [],
        prices: [],
        rents: [],
        counts: [],
        products: [],
        features: [],
      };
      const e = createChart(at(), empty as unknown as ChartSpec, { animation: false });
      expect(e.svg.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
      expect(e.toCSV()).not.toMatch(/NaN|undefined/);
      e.destroy();
    }
  });

  it('pays a loan back to zero, interest and principal adding up', () => {
    const rows = schedule({ type: 'amortization', amount: 200000, rate: 3, years: 20 });
    expect(rows).toHaveLength(20);
    expect(rows.at(-1)!.balance).toBeCloseTo(0, 2);
    expect(rows.reduce((t, r) => t + r.principal, 0)).toBeCloseTo(200000, 2);
    expect(payment(200000, 3, 240)).toBeCloseTo(1109.2, 1);
    expect(payment(1200, 0, 12)).toBe(100);
  });

  it('works out ratios, capacity, yields and savings', () => {
    expect(ratioOf({ type: 'debtratio', income: 4000, charges: [{ name: 'Loan', value: 1400 }] })).toBe(35);
    const [ten] = capacities({ type: 'borrowing', income: 4000, rates: [{ years: 10, rate: 0 }] });
    expect(ten.monthly).toBe(1400);
    expect(ten.loan).toBeCloseTo(168000, 0);
    expect(yieldOf({ type: 'yieldgrid', prices: [], rents: [] }, 240000, 1000)).toBe(5);
    expect(yieldOf({ type: 'yieldgrid', prices: [], rents: [], charges: 0.25 }, 240000, 1000)).toBe(3.75);
    const g = growth({ type: 'compound', monthly: 100, rate: 0, years: 2, initial: 1000 });
    expect(g.at(-1)!.balance).toBe(3400);
    expect(g.at(-1)!.interest).toBe(0);
    expect(growth({ type: 'compound', monthly: 0, rate: 12, years: 1, initial: 100 })[1].balance).toBeCloseTo(
      112.68,
      2,
    );
  });

  it('follows the supply of a halving schedule', () => {
    const s = { type: 'halving', height: 0 } as const;
    expect(supplyAt(s, 210000)).toBe(10500000);
    expect(supplyAt(s, 420000)).toBe(15750000);
    expect(supplyAt(s, 210000 * 64)).toBeLessThanOrEqual(21000000);
  });

  it('measures promotions against the lowest price before them', () => {
    const [p] = promos({
      type: 'pricetrack',
      data: [
        { date: '2026-01-01', price: 100 },
        { date: '2026-01-20', price: 90 },
        { date: '2026-02-01', price: 120 },
        { date: '2026-02-10', price: 81 },
      ],
      promos: [{ from: '2026-02-10', to: '2026-02-20' }],
    });
    expect(p.reference).toBe(90);
    expect(p.cut).toBeCloseTo(10, 5);
  });

  it('reads ratings, volatility, product wins and charging energy', () => {
    expect(average({ type: 'ratings', counts: [1, 0, 0, 0, 1] })).toBe(3);
    const flat = cones({ type: 'volcone', prices: Array.from({ length: 50 }, (_, i) => 100 * 1.01 ** i) });
    expect(flat[0].now).toBeCloseTo(0, 6);
    expect(
      wins({
        type: 'specmatrix',
        products: [{ name: 'A' }, { name: 'B' }],
        features: [
          { name: 'W', values: [2, 1], better: 'low' },
          { name: 'X', values: [true, false] },
        ],
      }),
    ).toEqual([1, 1]);
    expect(
      energyOf({
        type: 'evcharge',
        data: [
          { minute: 0, soc: 10, power: 60 },
          { minute: 60, soc: 70, power: 60 },
        ],
      }),
    ).toBe(60);
  });

  it('turns the 3D building when dragged with rotate', async () => {
    const c = createChart(at(), { ...sample('lots3d', 1), rotate: true } as ChartSpec, { animation: false });
    const button = c.svg.querySelector<SVGGElement>('[data-part="turn"]')!;
    const first = c.svg.querySelector('[data-part="series"]')!.innerHTML;
    press(button, 'ArrowLeft');
    expect(c.svg.querySelector('[data-part="series"]')!.innerHTML).not.toBe(first);
    c.destroy();
  });

  it('calls onItemClick with the name', () => {
    const got: string[] = [];
    const c = createChart(at(), { ...sample('envelopes', 1), onItemClick: (n: string) => got.push(n) } as ChartSpec, {
      animation: false,
    });
    c.svg.querySelector<SVGElement>('[data-series="Rent"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(got).toEqual(['Rent']);
    c.destroy();
  });

  it('is fetched by the lazy loader', async () => {
    await load(...living);
    const c = createChart(at(), sample('wallet', 1), { animation: false });
    expect(c.svg.getAttribute('data-type')).toBe('wallet');
    c.destroy();
  });
});
