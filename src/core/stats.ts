/** Density of a sample (Gaussian kernel, Silverman bandwidth), at each of `at`. */
export function density(sample: number[], at: number[]): number[] {
  const n = sample.length;
  if (!n) return at.map(() => 0);
  const mean = sample.reduce((t, v) => t + v, 0) / n;
  const deviation = Math.sqrt(sample.reduce((t, v) => t + (v - mean) ** 2, 0) / n);
  const h = 1.06 * (deviation || 1) * n ** -0.2;
  return at.map(
    (x) => sample.reduce((t, v) => t + Math.exp(-0.5 * ((x - v) / h) ** 2), 0) / (n * h * Math.sqrt(2 * Math.PI)),
  );
}
export const range = (from: number, to: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => from + ((to - from) * i) / Math.max(1, count - 1));

/** Mean of the last `size` values; `null` until there are enough. */
export const movingAverage = (values: number[], size: number): (number | null)[] =>
  values.map((_, i) => (i + 1 < size ? null : values.slice(i + 1 - size, i + 1).reduce((t, v) => t + v, 0) / size));
