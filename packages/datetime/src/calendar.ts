// Calendar arithmetic on plain dates (year, month 1-12, day), with no time zone: the proleptic Gregorian calendar.

/** A calendar date, without time or zone. `m` is 1 to 12. */
export interface PlainDate {
  readonly y: number;
  readonly m: number;
  readonly d: number;
}

/** A time of day. */
export interface PlainTime {
  readonly h: number;
  readonly mi: number;
  readonly s: number;
}

const DAY = 86_400_000;
const pad = (n: number, size = 2): string => String(n).padStart(size, '0');

/** Days since 1970-01-01. */
export const dayNumber = (p: PlainDate): number => Math.floor(Date.UTC(p.y, p.m - 1, p.d) / DAY);

/** The date of a day number. */
export function fromDayNumber(n: number): PlainDate {
  const t = new Date(n * DAY);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

export const compare = (a: PlainDate, b: PlainDate): number => dayNumber(a) - dayNumber(b);
export const same = (a: PlainDate | null, b: PlainDate | null): boolean =>
  !!a && !!b && a.y === b.y && a.m === b.m && a.d === b.d;
export const addDays = (p: PlainDate, n: number): PlainDate => fromDayNumber(dayNumber(p) + n);
export const daysInMonth = (y: number, m: number): number => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Adds months and keeps the day when the month has it (31 January + 1 month = 28 or 29 February). */
export function addMonths(p: PlainDate, n: number): PlainDate {
  const index = p.y * 12 + (p.m - 1) + n;
  const y = Math.floor(index / 12);
  const m = (((index % 12) + 12) % 12) + 1;
  return { y, m, d: Math.min(p.d, daysInMonth(y, m)) };
}

/** Day of the week: 0 Monday to 6 Sunday. */
export const weekday = (p: PlainDate): number => (new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay() + 6) % 7;

/** First day of the week that holds `p`. `firstDay` is 0 Monday to 6 Sunday. */
export const startOfWeek = (p: PlainDate, firstDay: number): PlainDate =>
  addDays(p, -((weekday(p) - firstDay + 7) % 7));

/** ISO 8601 week: the week with the first Thursday of the year is week 1. */
export function isoWeek(p: PlainDate): { year: number; week: number } {
  const thursday = addDays(p, 3 - weekday(p));
  const first = dayNumber({ y: thursday.y, m: 1, d: 1 });
  return { year: thursday.y, week: Math.floor((dayNumber(thursday) - first) / 7) + 1 };
}

/** Monday of an ISO week. */
export function fromIsoWeek(year: number, week: number): PlainDate {
  const jan4 = { y: year, m: 1, d: 4 };
  return addDays(startOfWeek(jan4, 0), (week - 1) * 7);
}

export const quarterOf = (m: number): number => Math.floor((m - 1) / 3) + 1;

/** The six weeks shown for a month: 42 dates, from the first day of the first week. */
export function monthGrid(y: number, m: number, firstDay: number): PlainDate[] {
  const start = startOfWeek({ y, m, d: 1 }, firstDay);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export const clampDate = (p: PlainDate, min: PlainDate | null, max: PlainDate | null): PlainDate =>
  min && compare(p, min) < 0 ? min : max && compare(p, max) > 0 ? max : p;

// ── Text forms (ISO 8601) ──────────────────────────────────────────────────────────────────────────────────────

export const dateText = (p: PlainDate): string => `${pad(p.y, 4)}-${pad(p.m)}-${pad(p.d)}`;
export const timeText = (t: PlainTime, seconds = false): string =>
  `${pad(t.h)}:${pad(t.mi)}${seconds ? `:${pad(t.s)}` : ''}`;
export const monthText = (p: PlainDate): string => `${pad(p.y, 4)}-${pad(p.m)}`;
export const quarterText = (p: PlainDate): string => `${pad(p.y, 4)}-Q${quarterOf(p.m)}`;
export function weekText(p: PlainDate): string {
  const w = isoWeek(p);
  return `${pad(w.year, 4)}-W${pad(w.week)}`;
}

/** Reads `2026-12-04`. Returns null for a text that is not a real date. */
export function parseDate(text: string): PlainDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text.trim());
  if (!m) return null;
  const p = { y: +m[1], m: +m[2], d: +m[3] };
  return p.m >= 1 && p.m <= 12 && p.d >= 1 && p.d <= daysInMonth(p.y, p.m) ? p : null;
}

/** Reads `14:30` or `14:30:15`. */
export function parseTime(text: string): PlainTime | null {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(text.trim());
  if (!m) return null;
  const t = { h: +m[1], mi: +m[2], s: +(m[3] ?? 0) };
  return t.h < 24 && t.mi < 60 && t.s < 60 ? t : null;
}

// ── Periods ────────────────────────────────────────────────────────────────────────────────────────────────────

/** Names of the ready-made periods. */
export type PeriodName =
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'last30'
  | 'thisWeek'
  | 'lastWeek'
  | 'thisMonth'
  | 'lastMonth'
  | 'thisQuarter'
  | 'lastQuarter'
  | 'thisYear'
  | 'lastYear'
  | 'yearToDate';

export const PERIODS: readonly PeriodName[] = [
  'today',
  'yesterday',
  'last7',
  'last30',
  'thisWeek',
  'lastWeek',
  'thisMonth',
  'lastMonth',
  'thisQuarter',
  'lastQuarter',
  'thisYear',
  'lastYear',
  'yearToDate',
];

const monthSpan = (y: number, m: number, count: number): [PlainDate, PlainDate] => {
  const start = { y, m, d: 1 };
  const last = addMonths(start, count - 1);
  return [start, { y: last.y, m: last.m, d: daysInMonth(last.y, last.m) }];
};

/** First and last day (both included) of a ready-made period, counted from `today`. */
export function period(name: PeriodName, today: PlainDate, firstDay: number): [PlainDate, PlainDate] {
  const week = startOfWeek(today, firstDay);
  const q = (quarterOf(today.m) - 1) * 3 + 1;
  switch (name) {
    case 'today':
      return [today, today];
    case 'yesterday':
      return [addDays(today, -1), addDays(today, -1)];
    case 'last7':
      return [addDays(today, -6), today];
    case 'last30':
      return [addDays(today, -29), today];
    case 'thisWeek':
      return [week, addDays(week, 6)];
    case 'lastWeek':
      return [addDays(week, -7), addDays(week, -1)];
    case 'thisMonth':
      return monthSpan(today.y, today.m, 1);
    case 'lastMonth': {
      const p = addMonths({ ...today, d: 1 }, -1);
      return monthSpan(p.y, p.m, 1);
    }
    case 'thisQuarter':
      return monthSpan(today.y, q, 3);
    case 'lastQuarter': {
      const p = addMonths({ y: today.y, m: q, d: 1 }, -3);
      return monthSpan(p.y, p.m, 3);
    }
    case 'thisYear':
      return monthSpan(today.y, 1, 12);
    case 'lastYear':
      return monthSpan(today.y - 1, 1, 12);
    case 'yearToDate':
      return [{ y: today.y, m: 1, d: 1 }, today];
  }
}
