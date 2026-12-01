import { expect, it } from 'vitest';
import { circleDistance } from '../src/charts/circular/venn.ts';
import { shareCells } from '../src/charts/comparison/waffle.ts';

it('places circles by their shared area', () => {
  expect(circleDistance(1, 1, 0)).toBeCloseTo(2, 3);
  expect(circleDistance(2, 1, Math.PI)).toBeCloseTo(1, 1);
});
it('shares every cell of a waffle', () => {
  for (const v of [[1, 1, 1], [99, 0.4, 0.6], [5]]) expect(shareCells(v, 100).reduce((a, b) => a + b)).toBe(100);
  expect(shareCells([0, 0], 100)).toEqual([0, 0]);
});
