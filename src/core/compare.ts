import { formatter } from './format.ts';

export interface Comparison {
  /** The figure to compare with. */
  value: number;
  /** What it is: « last year », « target ». */
  label?: string;
  show?: 'percent' | 'value' | 'both';
  /** A fall is good news (costs, delays). */
  lowerIsBetter?: boolean;
}
export interface Compared {
  direction: 'up' | 'down' | 'same';
  good: boolean | null;
  text: string;
  label: string;
}

export const GOOD = '#1f8a5b';
export const BAD = '#c8384f';

/** How `value` stands beside another figure, ready to be written. */
export function compareFigures(value: number, c: Comparison, write: (v: number) => string, locale?: string): Compared {
  const difference = value - c.value;
  const direction = difference > 0 ? 'up' : difference < 0 ? 'down' : 'same';
  // A share of zero means nothing: the difference is written instead.
  const share =
    c.value === 0 ? null : formatter({ percent: 'ratio', decimals: [0, 1] }, locale)(Math.abs(difference / c.value));
  const amount = write(Math.abs(difference));
  const shown = c.show ?? 'percent';
  const text = shown === 'value' || share === null ? amount : shown === 'both' ? `${share} (${amount})` : share;
  return {
    direction,
    good: direction === 'same' ? null : (direction === 'up') !== !!c.lowerIsBetter,
    text,
    label: c.label ?? '',
  };
}

/** Triangle up, triangle down or bar, in a square of 10. */
export const arrowPath = (d: Compared['direction']): string =>
  d === 'up' ? 'M5 1L9.5 9H.5Z' : d === 'down' ? 'M5 9L.5 1H9.5Z' : 'M.5 4H9.5V6.2H.5Z';
/** In words, for screen readers. */
export const inWords = (c: Compared): string =>
  `${c.direction === 'up' ? '+' : c.direction === 'down' ? '−' : ''}${c.text}${c.label ? ` ${c.label}` : ''}`;
