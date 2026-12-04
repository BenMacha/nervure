// The pick as data: reading a value, writing it back as ISO text, its two instants and its text. No DOM here.
import {
  addDays,
  addMonths,
  compare,
  dateText,
  daysInMonth,
  fromIsoWeek,
  isoWeek,
  monthText,
  parseDate,
  parseTime,
  quarterOf,
  quarterText,
  startOfWeek,
  timeText,
  weekText,
  type PlainDate,
  type PlainTime,
} from './calendar.ts';
import type { Labels } from './i18n.ts';
import type { Mode, PickerOptions, PickerValue, Selection } from './types.ts';
import { instant, offsetText, wallClock } from './zone.ts';

export const MIDNIGHT: PlainTime = { h: 0, mi: 0, s: 0 };

/** What is picked. `dates` holds one day (date, week, month, quarter, year, time), two (range) or several (multiple). */
export interface Pick {
  dates: PlainDate[];
  /** Time of the first and of the last day, when the hour is picked. */
  times: [PlainTime, PlainTime];
}

export interface Shape {
  mode: Mode;
  time: boolean;
  seconds: boolean;
  zone: string;
  locale: string;
  hour12: boolean | undefined;
}

export const emptyPick = (): Pick => ({ dates: [], times: [MIDNIGHT, MIDNIGHT] });

/** True when the pick is whole: a range has its two days. */
export const complete = (pick: Pick, mode: Mode): boolean =>
  mode === 'range' ? pick.dates.length === 2 : pick.dates.length > 0;

// ── Reading a value ────────────────────────────────────────────────────────────────────────────────────────────

/** One date, with its time when the text has one. A text with an offset or `Z` is an instant, read in the zone. */
function readMoment(value: string | Date, zone: string): { date: PlainDate; time: PlainTime | null } | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    const w = wallClock(value.getTime(), zone);
    return { date: { y: w.y, m: w.m, d: w.d }, time: { h: w.h, mi: w.mi, s: w.s } };
  }
  const text = value.trim();
  const date = parseDate(text);
  if (!date) return null;
  const rest = text.slice(10);
  if (!rest) return { date, time: null };
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(rest)) {
    const epoch = Date.parse(text);
    return Number.isNaN(epoch) ? null : readMoment(new Date(epoch), zone);
  }
  const time = parseTime(rest.replace(/^[T ]/, '').replace(/\.\d+$/, ''));
  return time ? { date, time } : null;
}

/** Reads a value for a mode. An unreadable value gives an empty pick. */
export function readValue(value: PickerValue | Date | undefined, shape: Shape): Pick {
  const pick = emptyPick();
  if (value === null || value === undefined || value === '') return pick;
  const { mode, zone } = shape;
  if (mode === 'multiple') {
    const list = Array.isArray(value) ? value : [value];
    for (const v of list) {
      const m = typeof v === 'string' || v instanceof Date ? readMoment(v, zone) : null;
      if (m && !pick.dates.some((d) => compare(d, m.date) === 0)) pick.dates.push(m.date);
    }
    pick.dates.sort(compare);
    return pick;
  }
  if (mode === 'range') {
    const pair: readonly (string | undefined)[] = Array.isArray(value)
      ? (value as readonly string[])
      : typeof value === 'object' && !(value instanceof Date)
        ? [(value as { start: string }).start, (value as { end: string }).end]
        : [];
    const a = pair[0] ? readMoment(pair[0], zone) : null;
    const b = pair[1] ? readMoment(pair[1], zone) : null;
    if (a && b) {
      const [first, last] = compare(a.date, b.date) <= 0 ? [a, b] : [b, a];
      pick.dates = [first.date, last.date];
      pick.times = [first.time ?? MIDNIGHT, last.time ?? MIDNIGHT];
    }
    return pick;
  }
  if (value instanceof Date || typeof value !== 'string') {
    const m = value instanceof Date ? readMoment(value, zone) : null;
    if (m) {
      pick.dates = [m.date];
      pick.times = [m.time ?? MIDNIGHT, MIDNIGHT];
    }
    return pick;
  }
  const text = value.trim();
  let m: RegExpExecArray | null;
  if (mode === 'time') {
    const t = parseTime(text);
    if (t) {
      pick.dates = [{ y: 1970, m: 1, d: 1 }];
      pick.times = [t, MIDNIGHT];
    }
  } else if (mode === 'week' && (m = /^(\d{4})-W(\d{1,2})$/i.exec(text))) pick.dates = [fromIsoWeek(+m[1], +m[2])];
  else if (mode === 'month' && (m = /^(\d{4})-(\d{2})$/.exec(text)) && +m[2] >= 1 && +m[2] <= 12)
    pick.dates = [{ y: +m[1], m: +m[2], d: 1 }];
  else if (mode === 'quarter' && (m = /^(\d{4})-Q([1-4])$/i.exec(text)))
    pick.dates = [{ y: +m[1], m: (+m[2] - 1) * 3 + 1, d: 1 }];
  else if (mode === 'year' && (m = /^(\d{4})$/.exec(text))) pick.dates = [{ y: +m[1], m: 1, d: 1 }];
  else {
    const moment = readMoment(text, zone);
    if (moment) {
      pick.dates = [moment.date];
      pick.times = [moment.time ?? MIDNIGHT, MIDNIGHT];
    }
  }
  return pick;
}

// ── Writing the value ──────────────────────────────────────────────────────────────────────────────────────────

function momentText(date: PlainDate, time: PlainTime, shape: Shape): string {
  if (!shape.time) return dateText(date);
  return `${dateText(date)}T${timeText(time, shape.seconds)}${offsetText(instant(date, time, shape.zone), shape.zone)}`;
}

/** The pick as ISO text, in the form of its mode. */
export function writeValue(pick: Pick, shape: Shape): PickerValue {
  const [first, last] = pick.dates;
  if (shape.mode === 'multiple') return pick.dates.map(dateText);
  if (!first) return null;
  switch (shape.mode) {
    case 'range':
      return last
        ? { start: momentText(first, pick.times[0], shape), end: momentText(last, pick.times[1], shape) }
        : null;
    case 'week':
      return weekText(first);
    case 'month':
      return monthText(first);
    case 'quarter':
      return quarterText(first);
    case 'year':
      return String(first.y).padStart(4, '0');
    case 'time':
      return timeText(pick.times[0], shape.seconds);
    default:
      return momentText(first, pick.times[0], shape);
  }
}

/** First instant of the pick and the instant just after it. */
export function bounds(pick: Pick, shape: Shape): [Date | null, Date | null] {
  const [first, last] = pick.dates;
  const { mode, zone } = shape;
  if (!first || mode === 'time' || mode === 'multiple' || (mode === 'range' && !last)) return [null, null];
  const at = (d: PlainDate, t: PlainTime = MIDNIGHT): Date => new Date(instant(d, t, zone));
  switch (mode) {
    case 'range':
      return shape.time ? [at(first, pick.times[0]), at(last, pick.times[1])] : [at(first), at(addDays(last, 1))];
    case 'week': {
      const monday = startOfWeek(first, 0);
      return [at(monday), at(addDays(monday, 7))];
    }
    case 'month':
      return [at({ ...first, d: 1 }), at(addMonths({ ...first, d: 1 }, 1))];
    case 'quarter': {
      const start = { y: first.y, m: (quarterOf(first.m) - 1) * 3 + 1, d: 1 };
      return [at(start), at(addMonths(start, 3))];
    }
    case 'year':
      return [at({ y: first.y, m: 1, d: 1 }), at({ y: first.y + 1, m: 1, d: 1 })];
    default:
      return shape.time ? [at(first, pick.times[0]), at(first, pick.times[0])] : [at(first), at(addDays(first, 1))];
  }
}

// ── Text for the reader ────────────────────────────────────────────────────────────────────────────────────────

const noon = (d: PlainDate): Date => new Date(Date.UTC(d.y, d.m - 1, d.d, 12));

function momentLabel(date: PlainDate, time: PlainTime, shape: Shape, custom?: Intl.DateTimeFormatOptions): string {
  if (!shape.time)
    return new Intl.DateTimeFormat(shape.locale, { ...(custom ?? { dateStyle: 'medium' }), timeZone: 'UTC' }).format(
      noon(date),
    );
  const options: Intl.DateTimeFormatOptions = custom ?? {
    dateStyle: 'medium',
    timeStyle: shape.seconds ? 'medium' : 'short',
  };
  return new Intl.DateTimeFormat(shape.locale, { ...options, hour12: shape.hour12, timeZone: shape.zone }).format(
    instant(date, time, shape.zone),
  );
}

/** The pick as the field writes it. */
export function textOf(pick: Pick, shape: Shape, labels: Labels, custom?: Intl.DateTimeFormatOptions): string {
  const [first, last] = pick.dates;
  if (!first) return '';
  const { locale } = shape;
  switch (shape.mode) {
    case 'multiple':
      return pick.dates.map((d) => momentLabel(d, MIDNIGHT, { ...shape, time: false }, custom)).join(', ');
    case 'range':
      return last
        ? `${momentLabel(first, pick.times[0], shape, custom)} – ${momentLabel(last, pick.times[1], shape, custom)}`
        : '';
    case 'week': {
      const w = isoWeek(first);
      return `${labels.week}${w.week} ${w.year}`;
    }
    case 'month':
      return new Intl.DateTimeFormat(locale, {
        ...(custom ?? { month: 'long', year: 'numeric' }),
        timeZone: 'UTC',
      }).format(noon(first));
    case 'quarter':
      return `${labels.quarter}${quarterOf(first.m)} ${first.y}`;
    case 'year':
      return String(first.y);
    case 'time': {
      const t = pick.times[0];
      return new Intl.DateTimeFormat(locale, {
        ...(custom ?? { timeStyle: shape.seconds ? 'medium' : 'short' }),
        hour12: shape.hour12,
        timeZone: 'UTC',
      }).format(Date.UTC(1970, 0, 1, t.h, t.mi, t.s));
    }
    default:
      return momentLabel(first, pick.times[0], shape, custom);
  }
}

/** The whole selection: value, instants, zone and text. */
export function selectionOf(pick: Pick, shape: Shape, labels: Labels, format?: PickerOptions['format']): Selection {
  const [start, end] = bounds(pick, shape);
  const base = {
    mode: shape.mode,
    value: writeValue(pick, shape),
    start,
    end,
    zone: shape.zone,
    text: textOf(pick, shape, labels, typeof format === 'object' ? format : undefined),
  };
  return typeof format === 'function' && complete(pick, shape.mode) ? { ...base, text: format(base) } : base;
}

/** Last day of a month, for the grids. */
export const lastOfMonth = (y: number, m: number): PlainDate => ({ y, m, d: daysInMonth(y, m) });
