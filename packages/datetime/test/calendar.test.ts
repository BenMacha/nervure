import { describe, expect, it } from 'vitest';
import {
  addMonths,
  dateText,
  fromIsoWeek,
  isoWeek,
  monthGrid,
  parseDate,
  parseTime,
  period,
  startOfWeek,
  weekText,
  weekday,
} from '../src/calendar.ts';

const d = (text: string) => parseDate(text)!;

describe('calendar', () => {
  it('reads real dates only', () => {
    expect(parseDate('2026-12-04')).toEqual({ y: 2026, m: 12, d: 4 });
    expect(parseDate('2026-02-30')).toBeNull();
    expect(parseDate('2024-02-29')).not.toBeNull();
    expect(parseDate('04/12/2026')).toBeNull();
    expect(parseTime('14:30')).toEqual({ h: 14, mi: 30, s: 0 });
    expect(parseTime('24:00')).toBeNull();
  });

  it('adds months and keeps the day when it exists', () => {
    expect(dateText(addMonths(d('2026-01-31'), 1))).toBe('2026-02-28');
    expect(dateText(addMonths(d('2024-01-31'), 1))).toBe('2024-02-29');
    expect(dateText(addMonths(d('2026-01-15'), -2))).toBe('2025-11-15');
    expect(dateText(addMonths(d('2026-12-01'), 1))).toBe('2027-01-01');
  });

  it('counts weekdays from Monday and weeks as ISO 8601', () => {
    expect(weekday(d('2026-12-04'))).toBe(4); // a Friday
    expect(isoWeek(d('2026-12-04'))).toEqual({ year: 2026, week: 49 });
    expect(isoWeek(d('2027-01-01'))).toEqual({ year: 2026, week: 53 });
    expect(isoWeek(d('2024-12-30'))).toEqual({ year: 2025, week: 1 });
    expect(weekText(d('2026-01-01'))).toBe('2026-W01');
    expect(dateText(fromIsoWeek(2026, 49))).toBe('2026-11-30');
    expect(dateText(fromIsoWeek(2025, 1))).toBe('2024-12-30');
  });

  it('starts the week on the day of the locale', () => {
    expect(dateText(startOfWeek(d('2026-12-04'), 0))).toBe('2026-11-30');
    expect(dateText(startOfWeek(d('2026-12-04'), 6))).toBe('2026-11-29');
    expect(dateText(startOfWeek(d('2026-12-04'), 5))).toBe('2026-11-28');
  });

  it('draws six weeks for a month', () => {
    const grid = monthGrid(2026, 12, 0);
    expect(grid).toHaveLength(42);
    expect(dateText(grid[0])).toBe('2026-11-30');
    expect(dateText(grid[41])).toBe('2027-01-10');
  });

  it('gives the ready-made periods from today', () => {
    const today = d('2026-12-04');
    const span = (name: Parameters<typeof period>[0]) => period(name, today, 0).map(dateText);
    expect(span('today')).toEqual(['2026-12-04', '2026-12-04']);
    expect(span('last7')).toEqual(['2026-11-28', '2026-12-04']);
    expect(span('last30')).toEqual(['2026-11-05', '2026-12-04']);
    expect(span('thisWeek')).toEqual(['2026-11-30', '2026-12-06']);
    expect(span('lastWeek')).toEqual(['2026-11-23', '2026-11-29']);
    expect(span('thisMonth')).toEqual(['2026-12-01', '2026-12-31']);
    expect(span('lastMonth')).toEqual(['2026-11-01', '2026-11-30']);
    expect(span('thisQuarter')).toEqual(['2026-10-01', '2026-12-31']);
    expect(span('lastQuarter')).toEqual(['2026-07-01', '2026-09-30']);
    expect(span('thisYear')).toEqual(['2026-01-01', '2026-12-31']);
    expect(span('lastYear')).toEqual(['2025-01-01', '2025-12-31']);
    expect(span('yearToDate')).toEqual(['2026-01-01', '2026-12-04']);
    expect(period('lastQuarter', d('2026-02-10'), 0).map(dateText)).toEqual(['2025-10-01', '2025-12-31']);
  });
});
