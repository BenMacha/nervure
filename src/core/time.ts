/** Dates on an axis: parsing, ticks chosen by span, and labels in the reader's language. Local time. */
export type TimeUnit = 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';

const ISO = /^(\d{4})-(\d{2})(?:-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?)?$/;
const MS: Record<TimeUnit, number> = {
  minute: 6e4,
  hour: 36e5,
  day: 864e5,
  week: 6048e5,
  month: 2592e6,
  year: 31536e6,
};
const STEPS: [TimeUnit, number][] = [
  ['minute', 1],
  ['minute', 5],
  ['minute', 15],
  ['minute', 30],
  ['hour', 1],
  ['hour', 3],
  ['hour', 6],
  ['hour', 12],
  ['day', 1],
  ['day', 2],
  ['week', 1],
  ['month', 1],
  ['month', 3],
  ['month', 6],
  ['year', 1],
];

/** Milliseconds of a Date, an ISO string (`2024-03`, `2024-03-01`, `2024-03-01T08:00`) or a number; else null. */
export function toTime(v: unknown, numbers = true): number | null {
  if (v instanceof Date) return Number.isFinite(v.getTime()) ? v.getTime() : null;
  if (typeof v === 'number') return numbers && Number.isFinite(v) ? v : null;
  const m = typeof v === 'string' ? ISO.exec(v.trim()) : null;
  if (!m) return null;
  // without a zone, the date is local (Date.parse would read `2024-03-01` as UTC)
  const t = m[7]
    ? Date.parse(v as string)
    : new Date(+m[1], +m[2] - 1, +(m[3] ?? 1), +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0)).getTime();
  return Number.isFinite(t) ? t : null;
}

/** Times of the categories when they are all dates (`force`: numbers count as timestamps), else null. */
export function timesOf(values: readonly unknown[], force = false): number[] | null {
  if (!values.length) return null;
  const times = values.map((v) => toTime(v, force));
  return times.every((t): t is number => t !== null) ? times : null;
}

const floor = (t: number, unit: TimeUnit, step: number): Date => {
  const d = new Date(t);
  const down = (v: number) => v - (((v % step) + step) % step);
  d.setSeconds(0, 0);
  if (unit === 'minute') d.setMinutes(down(d.getMinutes()));
  else d.setMinutes(0);
  if (unit === 'hour') d.setHours(down(d.getHours()));
  else if (unit !== 'minute') d.setHours(0);
  if (unit === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  if (unit === 'day') d.setDate(1 + down(d.getDate() - 1));
  if (unit === 'month' || unit === 'year') d.setDate(1);
  if (unit === 'month') d.setMonth(down(d.getMonth()));
  if (unit === 'year') d.setFullYear(down(d.getFullYear()), 0, 1);
  return d;
};
const add = (d: Date, unit: TimeUnit, step: number): void => {
  if (unit === 'minute') d.setMinutes(d.getMinutes() + step);
  else if (unit === 'hour') d.setHours(d.getHours() + step);
  else if (unit === 'day' || unit === 'week') d.setDate(d.getDate() + step * (unit === 'week' ? 7 : 1));
  else if (unit === 'month') d.setMonth(d.getMonth() + step);
  else d.setFullYear(d.getFullYear() + step);
};

/** Round dates between `from` and `to`, about `count` of them, and how to write each one. */
export function timeTicks(
  from: number,
  to: number,
  count: number,
  locale?: string,
): { ticks: number[]; unit: TimeUnit; step: number; label: (t: number, first?: boolean) => string } {
  const span = Math.max(1, to - from);
  const wanted = span / Math.max(1, count);
  const [unit, first] = STEPS.find(([u, s]) => MS[u] * s >= wanted) ?? ['year', 1];
  let step = first;
  if (unit === 'year') {
    const years = wanted / MS.year;
    const power = 10 ** Math.floor(Math.log10(Math.max(1, years)));
    step = ([1, 2, 5, 10].find((k) => k * power >= years) ?? 10) * power;
  }
  const ticks: number[] = [];
  const d = floor(from, unit, step);
  while (d.getTime() <= to && ticks.length < 500) {
    if (d.getTime() >= from) ticks.push(d.getTime());
    add(d, unit, step);
  }
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o);
  const clock = f({ hour: '2-digit', minute: '2-digit' });
  const day = f({ day: 'numeric', month: 'short' });
  const month = f({ month: 'short' });
  const monthYear = f({ month: 'short', year: 'numeric' });
  const year = f({ year: 'numeric' });
  const label = (t: number, first = false): string => {
    const d = new Date(t);
    if (unit === 'minute' || unit === 'hour')
      return (first || (d.getHours() === 0 && d.getMinutes() === 0) ? day : clock).format(d);
    if (unit === 'day' || unit === 'week') return (d.getMonth() === 0 && d.getDate() <= 7 ? monthYear : day).format(d);
    if (unit === 'month') return (first || d.getMonth() === 0 ? monthYear : month).format(d);
    return year.format(d);
  };
  return { ticks, unit, step, label };
}

/** How to write one date of the data in full: with the time if some have one, the month only if all are months. */
export function timeFormat(times: number[], locale?: string): (t: number) => string {
  const dates = times.map((t) => new Date(t));
  const o: Intl.DateTimeFormatOptions = dates.some((d) => d.getHours() || d.getMinutes())
    ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : dates.length > 1 && dates.every((d) => d.getDate() === 1)
      ? { month: 'long', year: 'numeric' }
      : { day: 'numeric', month: 'short', year: 'numeric' };
  const f = new Intl.DateTimeFormat(locale, o);
  return (t) => f.format(t);
}

/** Short local ISO text of a date, for tables and files: `2024-03-01`, or `2024-03-01T08:30`. */
export function isoDate(t: number): string {
  const d = new Date(t);
  const two = (v: number) => String(v).padStart(2, '0');
  const date = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  return d.getHours() || d.getMinutes() ? `${date}T${two(d.getHours())}:${two(d.getMinutes())}` : date;
}

/** Index of the category matching a key: its name, or the nearest date (`clamp`: even outside). -1 when none. */
export function locate(
  categories: readonly unknown[],
  key: string | number,
  times?: number[] | null,
  clamp = false,
): number {
  const named = categories.findIndex((x) => String(x) === String(key));
  if (named >= 0 || !times?.length) return named;
  const t = toTime(key);
  if (t === null || (!clamp && (t < Math.min(...times) || t > Math.max(...times)))) return -1;
  let best = 0;
  times.forEach((v, i) => {
    if (Math.abs(v - t) < Math.abs(times[best] - t)) best = i;
  });
  return best;
}
