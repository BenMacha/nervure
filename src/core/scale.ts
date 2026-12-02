/** Round step (1, 2, 2.5 or 5 × a power of ten) giving about `count` intervals. */
export function niceStep(span: number, count: number): number {
  if (!(span > 0)) return 1;
  const raw = span / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * power;
}

export interface Domain {
  min: number;
  max: number;
  ticks: number[];
}

/** Rounded domain and its ticks. `zero` keeps 0 inside (bars, areas). */
export function niceDomain(
  values: number[],
  {
    count = 5,
    zero = false,
    min,
    max,
    step: wanted,
  }: { count?: number; zero?: boolean; min?: number; max?: number; step?: number } = {},
): Domain {
  const finite = values.filter(Number.isFinite);
  let lo = min ?? (finite.length ? Math.min(...finite) : 0);
  let hi = max ?? (finite.length ? Math.max(...finite) : 1);
  if (zero) {
    lo = Math.min(0, lo);
    hi = Math.max(0, hi);
  }
  if (lo === hi) {
    if (hi === 0) hi = 1;
    else if (hi > 0) lo = min ?? Math.min(0, lo);
    else hi = max ?? 0;
  }
  // a step of your own, unless it would write more than 200 ticks
  const step = wanted && wanted > 0 && (hi - lo) / wanted <= 200 ? wanted : niceStep(hi - lo, count);
  const a = min ?? Math.floor(lo / step + 1e-9) * step;
  const b = max ?? Math.ceil(hi / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let i = Math.ceil(a / step - 1e-9); i * step <= b + step * 1e-6; i++)
    ticks.push(Number((i * step).toPrecision(12)));
  return { min: a, max: b, ticks };
}

export const linear =
  (d: Domain, from: number, to: number) =>
  (v: number): number =>
    from + ((v - d.min) / (d.max - d.min || 1)) * (to - from);

/** Powers of ten around the positive values; zero and negative numbers have no place on a log scale. */
export function logDomain(values: number[], { min, max }: { min?: number; max?: number } = {}): Domain {
  const positive = values.filter((v) => Number.isFinite(v) && v > 0);
  const lo = Math.floor(Math.log10(min ?? (positive.length ? Math.min(...positive) : 1)) + 1e-9);
  const hi = Math.max(lo + 1, Math.ceil(Math.log10(max ?? (positive.length ? Math.max(...positive) : 10)) - 1e-9));
  return { min: 10 ** lo, max: 10 ** hi, ticks: Array.from({ length: hi - lo + 1 }, (_, i) => 10 ** (lo + i)) };
}
export const logarithmic =
  (d: Domain, from: number, to: number) =>
  (v: number): number =>
    from +
    ((Math.log10(Math.max(v, d.min)) - Math.log10(d.min)) / (Math.log10(d.max) - Math.log10(d.min))) * (to - from);

/** Quartiles and whiskers (1.5 × the interquartile range) of a sample. */
export function boxStats(sample: number[]): {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  outliers: number[];
} {
  const v = sample.filter(Number.isFinite).sort((a, b) => a - b);
  const at = (p: number) => {
    const i = (v.length - 1) * p;
    const k = Math.floor(i);
    return v[k] + (v[Math.min(k + 1, v.length - 1)] - v[k]) * (i - k);
  };
  if (!v.length) return { min: 0, q1: 0, median: 0, q3: 0, max: 0, outliers: [] };
  const q1 = at(0.25);
  const q3 = at(0.75);
  const reach = 1.5 * (q3 - q1);
  const kept = v.filter((x) => x >= q1 - reach && x <= q3 + reach);
  return {
    min: kept[0],
    q1,
    median: at(0.5),
    q3,
    max: kept[kept.length - 1],
    outliers: v.filter((x) => x < kept[0] || x > kept[kept.length - 1]),
  };
}

/** How many categories to skip so that labels of `width` pixels never touch. */
export const labelStride = (count: number, available: number, width: number): number =>
  Math.max(1, Math.ceil((count * width) / Math.max(1, available)));

/** What an axis of the caller can ask: a suggested range, a step, a number of ticks. */
export interface AxisRange {
  min?: number;
  max?: number;
  suggestedMin?: number;
  suggestedMax?: number;
  step?: number;
  ticks?: number;
  scale?: 'linear' | 'log';
}
/** Domain of an axis: the values, widened to `suggestedMin`/`suggestedMax`, on a linear or a log scale. */
export function axisDomain(values: number[], a: AxisRange, count: number, zero = false): Domain {
  const all = [...values];
  for (const v of [a.suggestedMin, a.suggestedMax]) if (v !== undefined && Number.isFinite(v)) all.push(v);
  if (a.scale === 'log') return logDomain(all, a);
  return niceDomain(all, {
    zero,
    count: a.ticks && a.ticks > 0 ? Math.max(1, a.ticks - 1) : count,
    min: a.min,
    max: a.max,
    step: a.step,
  });
}
