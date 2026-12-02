import { isNum } from '../../../core/context.ts';
import type { Series, XYSpec } from '../../../types.ts';

/** A series whose colours are worked out: texts only, no function. */
export type PlainSeries = Omit<Series, 'color' | 'colors'> & { color?: string; colors?: (string | undefined)[] };
/** An `xy` spec whose colours are worked out. */
export type PlainXY = Omit<XYSpec, 'series'> & { series: PlainSeries[] };

/**
 * Indexes kept when a long series is thinned: the first and the last, then, in each bucket,
 * the lowest and the highest value of every series. Peaks and dips stay, whatever the length.
 */
export function thinIndexes(
  s: { categories: unknown[]; series: { data: (number | null)[] }[] },
  most: number,
): number[] {
  const n = s.categories.length;
  if (most < 4 || n <= most) return [];
  const buckets = Math.max(1, Math.floor((most - 2) / 2));
  const size = (n - 2) / buckets;
  const keep = new Set<number>([0, n - 1]);
  for (let b = 0; b < buckets; b++) {
    const from = 1 + Math.floor(b * size);
    const to = Math.min(n - 1, 1 + Math.floor((b + 1) * size));
    for (const x of s.series) {
      let lo = -1;
      let hi = -1;
      for (let i = from; i < to; i++) {
        const v = x.data[i];
        if (!isNum(v)) continue;
        if (lo < 0 || v < x.data[lo]!) lo = i;
        if (hi < 0 || v > x.data[hi]!) hi = i;
      }
      if (lo >= 0) keep.add(lo);
      if (hi >= 0) keep.add(hi);
    }
  }
  return [...keep].sort((a, b) => a - b);
}

/** The spec with only the categories at these indexes. */
export function pick(s: PlainXY, at: number[]): PlainXY {
  const take = <T>(a: T[] | undefined) => a && at.map((i) => a[i]);
  return {
    ...s,
    categories: at.map((i) => s.categories[i]),
    series: s.series.map((x) => ({
      ...x,
      data: at.map((i) => x.data[i]),
      low: take(x.low),
      colors: take(x.colors),
      labels: take(x.labels),
    })),
  };
}
