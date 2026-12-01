/** Round step (1, 2, 2.5 or 5 × a power of ten) giving about `count` intervals. */
export function niceStep(span: number, count: number): number {
  if (!(span > 0)) return 1;
  const raw = span / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * power;
}

export interface Domain { min: number; max: number; ticks: number[] }

/** Rounded domain and its ticks. `zero` keeps 0 inside (bars, areas). */
export function niceDomain(values: number[], { count = 5, zero = false, min, max }: { count?: number; zero?: boolean; min?: number; max?: number } = {}): Domain {
  const finite = values.filter(Number.isFinite);
  let lo = min ?? (finite.length ? Math.min(...finite) : 0);
  let hi = max ?? (finite.length ? Math.max(...finite) : 1);
  if (zero) { lo = Math.min(0, lo); hi = Math.max(0, hi); }
  if (lo === hi) { if (hi === 0) hi = 1; else if (hi > 0) lo = min ?? Math.min(0, lo); else hi = max ?? 0; }
  const step = niceStep(hi - lo, count);
  const a = min ?? Math.floor(lo / step + 1e-9) * step;
  const b = max ?? Math.ceil(hi / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let i = Math.ceil(a / step - 1e-9); i * step <= b + step * 1e-6; i++) ticks.push(Number((i * step).toPrecision(12)));
  return { min: a, max: b, ticks };
}

export const linear = (d: Domain, from: number, to: number) => (v: number): number => from + ((v - d.min) / (d.max - d.min || 1)) * (to - from);

/** How many categories to skip so that labels of `width` pixels never touch. */
export const labelStride = (count: number, available: number, width: number): number => Math.max(1, Math.ceil((count * width) / Math.max(1, available)));
