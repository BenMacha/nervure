import { describe, expect, it } from 'vitest';
import { LANGUAGES, firstDayOf, isRtl, labelsFor, monthNames, weekdayNames } from '../src/i18n.ts';
import { comparedSpan, granularityOf, readValue, selectionOf, spanOf, writeValue, type Shape } from '../src/model.ts';
import { dateText, parseDate } from '../src/calendar.ts';
import type { Mode } from '../src/types.ts';

const shape = (mode: Mode, more: Partial<Shape> = {}): Shape => ({
  mode,
  time: false,
  seconds: false,
  zone: 'Europe/Paris',
  locale: 'en',
  hour12: false,
  ...more,
});
const en = labelsFor('en');
const round = (mode: Mode, value: Parameters<typeof readValue>[0], more: Partial<Shape> = {}) =>
  writeValue(readValue(value, shape(mode, more)), shape(mode, more));

describe('values', () => {
  it('reads and writes each mode as ISO text', () => {
    expect(round('date', '2026-12-04')).toBe('2026-12-04');
    expect(round('week', '2026-W49')).toBe('2026-W49');
    expect(round('month', '2026-12')).toBe('2026-12');
    expect(round('quarter', '2026-Q4')).toBe('2026-Q4');
    expect(round('year', '2026')).toBe('2026');
    expect(round('time', '14:30')).toBe('14:30');
    expect(round('multiple', ['2026-12-10', '2026-12-04', '2026-12-04'])).toEqual(['2026-12-04', '2026-12-10']);
    expect(round('range', { start: '2026-12-10', end: '2026-12-04' })).toEqual({
      start: '2026-12-04',
      end: '2026-12-10',
    });
    expect(round('date', 'not a date')).toBeNull();
    expect(round('range', { start: '2026-12-04', end: '' })).toBeNull();
  });

  it('writes the hour with the offset of the zone, and reads an instant in the zone', () => {
    expect(round('date', '2026-12-04T14:30', { time: true })).toBe('2026-12-04T14:30+01:00');
    expect(round('date', '2026-07-14T14:30', { time: true })).toBe('2026-07-14T14:30+02:00');
    expect(round('date', '2026-12-04T13:30:00Z', { time: true })).toBe('2026-12-04T14:30+01:00');
    expect(round('date', '2026-12-04T13:30:00Z', { time: true, zone: 'Asia/Tokyo' })).toBe('2026-12-04T22:30+09:00');
    expect(round('date', '2026-12-04T13:30:00Z', { time: true, zone: 'UTC' })).toBe('2026-12-04T13:30Z');
    expect(round('date', new Date(Date.UTC(2026, 11, 4, 23, 30)), { time: true, zone: 'Asia/Tokyo' })).toBe(
      '2026-12-05T08:30+09:00',
    );
  });

  it('gives the two instants of a pick', () => {
    const span = (mode: Mode, value: Parameters<typeof readValue>[0], more: Partial<Shape> = {}) => {
      const s = selectionOf(readValue(value, shape(mode, more)), shape(mode, more), en);
      return [s.start?.toISOString(), s.end?.toISOString()];
    };
    expect(span('date', '2026-12-04')).toEqual(['2026-12-03T23:00:00.000Z', '2026-12-04T23:00:00.000Z']);
    expect(span('date', '2026-12-04', { zone: 'UTC' })).toEqual([
      '2026-12-04T00:00:00.000Z',
      '2026-12-05T00:00:00.000Z',
    ]);
    expect(span('range', { start: '2026-12-01', end: '2026-12-31' }, { zone: 'UTC' })).toEqual([
      '2026-12-01T00:00:00.000Z',
      '2027-01-01T00:00:00.000Z',
    ]);
    expect(span('week', '2026-W49', { zone: 'UTC' })).toEqual(['2026-11-30T00:00:00.000Z', '2026-12-07T00:00:00.000Z']);
    expect(span('month', '2026-02', { zone: 'UTC' })).toEqual(['2026-02-01T00:00:00.000Z', '2026-03-01T00:00:00.000Z']);
    expect(span('quarter', '2026-Q4', { zone: 'UTC' })).toEqual([
      '2026-10-01T00:00:00.000Z',
      '2027-01-01T00:00:00.000Z',
    ]);
    expect(span('year', '2026', { zone: 'UTC' })).toEqual(['2026-01-01T00:00:00.000Z', '2027-01-01T00:00:00.000Z']);
    // The day of the spring change is 23 hours long in Paris
    const [a, b] = span('date', '2026-03-29');
    expect((Date.parse(b!) - Date.parse(a!)) / 3_600_000).toBe(23);
    expect(span('time', '14:30')).toEqual([undefined, undefined]);
  });

  it('writes the text of the pick in the language', () => {
    const text = (mode: Mode, value: Parameters<typeof readValue>[0], locale: string, more: Partial<Shape> = {}) =>
      selectionOf(
        readValue(value, shape(mode, { locale, ...more })),
        shape(mode, { locale, ...more }),
        labelsFor(locale),
      ).text;
    expect(text('date', '2026-12-04', 'en')).toBe('Dec 4, 2026');
    expect(text('date', '2026-12-04', 'fr')).toBe('4 déc. 2026');
    expect(text('month', '2026-12', 'fr')).toBe('décembre 2026');
    expect(text('quarter', '2026-Q4', 'fr')).toBe('T4 2026');
    expect(text('quarter', '2026-Q4', 'en')).toBe('Q4 2026');
    expect(text('week', '2026-W49', 'de')).toBe('KW49 2026');
    expect(text('range', { start: '2026-12-01', end: '2026-12-31' }, 'en')).toBe('Dec 1, 2026 – Dec 31, 2026');
    expect(text('date', '', 'en')).toBe('');
    expect(text('date', '2026-12-04T14:30', 'fr', { time: true })).toContain('14:30');
  });
});

describe('languages', () => {
  it('has every word in every language', () => {
    expect(LANGUAGES.length).toBeGreaterThanOrEqual(28);
    expect(LANGUAGES).toContain('ar');
    expect(LANGUAGES).not.toContain('he');
    for (const lang of LANGUAGES) {
      const l = labelsFor(lang);
      const words = [
        l.today,
        l.now,
        l.clear,
        l.apply,
        l.cancel,
        l.from,
        l.to,
        l.time,
        l.week,
        l.quarter,
        l.previous,
        l.next,
        l.zone,
        ...Object.values(l.periods),
      ];
      expect(words, lang).toHaveLength(26);
      for (const w of [l.custom, l.compareTo, l.previousYear, l.previousPeriod, l.none]) expect(w, lang).toBeTruthy();
      for (const w of words) expect(w, lang).toBeTruthy();
    }
    expect(labelsFor('fr-CA').today).toBe("Aujourd'hui");
    expect(labelsFor('xx').today).toBe('Today');
    expect(labelsFor('fr', { clear: 'Vider', periods: { last7: 'Semaine glissante' } })).toMatchObject({
      clear: 'Vider',
      periods: { last7: 'Semaine glissante', yesterday: 'Hier' },
    });
  });

  it('follows the habits of the locale', () => {
    expect(isRtl('ar-TN')).toBe(true);
    expect(isRtl('fr')).toBe(false);
    expect(firstDayOf('fr-FR')).toBe(0);
    expect(firstDayOf('en-US')).toBe(6);
    expect(monthNames('fr')[11]).toBe('décembre');
    expect(monthNames('ar')).toHaveLength(12);
    expect(weekdayNames('fr', 0, 'long')[0]).toBe('lundi');
    expect(weekdayNames('en-US', 6, 'long')[0]).toBe('Sunday');
  });
});

describe('the period block', () => {
  const d = (text: string) => parseDate(text)!;
  const fit = (a: string, b: string) => granularityOf(d(a), d(b));

  it('finds the tab that fits two days', () => {
    expect(fit('2026-12-04', '2026-12-04')).toBe('day');
    expect(fit('2026-11-30', '2026-12-06')).toBe('week');
    expect(fit('2026-12-01', '2026-12-31')).toBe('month');
    expect(fit('2024-02-01', '2024-02-29')).toBe('month');
    expect(fit('2026-10-01', '2026-12-31')).toBe('quarter');
    expect(fit('2026-01-01', '2026-12-31')).toBe('year');
    expect(fit('2026-12-01', '2026-12-30')).toBe('custom');
    expect(fit('2026-12-01', '2026-12-07')).toBe('custom'); // seven days, but not from a Monday
    expect(fit('2026-11-01', '2027-01-31')).toBe('custom'); // three months, but not a quarter
  });

  it('gives the first and last day of each kind of pick', () => {
    const span = (mode: Mode, value: Parameters<typeof readValue>[0]) =>
      spanOf(readValue(value, shape(mode)), mode)?.map(dateText);
    expect(span('date', '2026-12-04')).toEqual(['2026-12-04', '2026-12-04']);
    expect(span('week', '2026-W49')).toEqual(['2026-11-30', '2026-12-06']);
    expect(span('month', '2026-02')).toEqual(['2026-02-01', '2026-02-28']);
    expect(span('quarter', '2026-Q4')).toEqual(['2026-10-01', '2026-12-31']);
    expect(span('year', '2026')).toEqual(['2026-01-01', '2026-12-31']);
    expect(span('range', { start: '2026-12-03', end: '2026-12-09' })).toEqual(['2026-12-03', '2026-12-09']);
    expect(span('month', '')).toBeUndefined();
  });

  it('gives the period to compare with', () => {
    const other = (a: string, b: string, kind: Parameters<typeof comparedSpan>[2]) =>
      comparedSpan(d(a), d(b), kind)?.map(dateText);
    expect(other('2026-12-01', '2026-12-31', 'previousYear')).toEqual(['2025-12-01', '2025-12-31']);
    expect(other('2026-12-01', '2026-12-31', 'previousPeriod')).toEqual(['2026-10-31', '2026-11-30']);
    expect(other('2024-02-29', '2024-02-29', 'previousYear')).toEqual(['2023-02-28', '2023-02-28']);
    expect(other('2026-10-01', '2026-12-31', 'previousPeriod')).toEqual(['2026-07-01', '2026-09-30']);
    expect(other('2026-12-01', '2026-12-31', 'none')).toBeUndefined();
  });
});
