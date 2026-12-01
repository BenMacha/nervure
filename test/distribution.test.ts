import { describe, expect, it } from 'vitest';
import { binsOf } from '../src/charts/distribution/histogram.ts';
import { hexOf } from '../src/charts/distribution/hexbin.ts';
import { swarm } from '../src/charts/distribution/beeswarm.ts';
import { density, range } from '../src/core/stats.ts';

describe('distributions', () => {
  it('counts every value once, the highest too', () => {
    const bins = binsOf([0, 1, 2, 3, 10], 5);
    expect(bins.reduce((t, b) => t + b.count, 0)).toBe(5);
    expect(binsOf([4, 4]).reduce((t, b) => t + b.count, 0)).toBe(2);
    expect(binsOf([])).toEqual([]);
  });
  it('has a density of area one', () => {
    const at = range(-10, 20, 600);
    expect((density([1, 2, 3, 8], at).reduce((t, v) => t + v, 0) * 30) / 599).toBeCloseTo(1, 2);
  });
  it('keeps the points of a swarm apart', () => {
    const xs = [5, 5, 6, 7, 5];
    const ys = swarm(xs, 2);
    xs.forEach((x, i) => {
      xs.forEach((z, j) => {
        if (j > i) expect(Math.hypot(x - z, ys[i] - ys[j])).toBeGreaterThan(3.9);
      });
    });
  });
  it('gives the nearest hexagon', () => {
    for (let i = 0; i < 200; i++) {
      const p = [(i * 37) % 301, (i * 53) % 211];
      const [x, y] = hexOf(p[0], p[1], 10);
      expect(Math.hypot(x - p[0], y - p[1])).toBeLessThanOrEqual(10.01);
    }
  });
});
