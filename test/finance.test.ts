import { describe, expect, it } from 'vitest';
import { bricks } from '../src/charts/finance/renko.ts';
import { smooth } from '../src/charts/finance/heikinashi.ts';
import { movingAverage } from '../src/core/stats.ts';

describe('prices', () => {
  it('lays one brick per move, both ways', () => {
    expect(
      bricks(
        [
          { label: 'a', close: 10 },
          { label: 'b', close: 12.4 },
          { label: 'c', close: 11.3 },
        ],
        1,
      ).map((b) => b.to),
    ).toEqual([11, 12]);
    expect(
      bricks(
        [
          { label: 'a', close: 10 },
          { label: 'b', close: 7 },
        ],
        1,
      ).map((b) => b.to),
    ).toEqual([9, 8, 7]);
  });
  it('smooths candles inside their extent', () => {
    const d = { label: 'a', open: 10, high: 14, low: 8, close: 12 };
    expect(smooth([d, d])[1]).toMatchObject({ open: 11, close: 11, high: 14, low: 8 });
  });
  it('waits for enough values', () => {
    expect(movingAverage([1, 2, 3], 2)).toEqual([null, 1.5, 2.5]);
  });
});
