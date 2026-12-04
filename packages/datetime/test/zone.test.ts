import { describe, expect, it } from 'vitest';
import { instant, isZone, offsetMinutes, offsetText, resolveZone, today, wallClock } from '../src/zone.ts';

const at = (y: number, m: number, d: number, h = 0, mi = 0) => ({ date: { y, m, d }, time: { h, mi, s: 0 } });
const iso = (epoch: number) => new Date(epoch).toISOString();

describe('time zones', () => {
  it('knows IANA names and UTC', () => {
    expect(isZone('Europe/Paris')).toBe(true);
    expect(isZone('Mars/Olympus')).toBe(false);
    expect(resolveZone('utc')).toBe('UTC');
    expect(resolveZone('Africa/Tunis')).toBe('Africa/Tunis');
    expect(isZone(resolveZone('local'))).toBe(true);
  });

  it('reads the wall clock of a zone', () => {
    const epoch = Date.UTC(2026, 11, 4, 9, 30);
    expect(wallClock(epoch, 'Europe/Paris')).toMatchObject({ y: 2026, m: 12, d: 4, h: 10, mi: 30 });
    expect(wallClock(epoch, 'Asia/Tokyo')).toMatchObject({ d: 4, h: 18, mi: 30 });
    expect(wallClock(epoch, 'America/Los_Angeles')).toMatchObject({ d: 4, h: 1, mi: 30 });
    expect(wallClock(epoch, 'Asia/Kolkata')).toMatchObject({ h: 15, mi: 0 });
    expect(offsetMinutes(epoch, 'Europe/Paris')).toBe(60);
    expect(offsetMinutes(Date.UTC(2026, 6, 1), 'Europe/Paris')).toBe(120);
    expect(offsetText(epoch, 'Asia/Kolkata')).toBe('+05:30');
    expect(offsetText(epoch, 'America/New_York')).toBe('-05:00');
    expect(offsetText(epoch, 'UTC')).toBe('Z');
  });

  it('turns a wall clock into an instant, winter and summer', () => {
    const winter = at(2026, 12, 4, 14, 30);
    expect(iso(instant(winter.date, winter.time, 'Europe/Paris'))).toBe('2026-12-04T13:30:00.000Z');
    const summer = at(2026, 7, 14, 14, 30);
    expect(iso(instant(summer.date, summer.time, 'Europe/Paris'))).toBe('2026-07-14T12:30:00.000Z');
    expect(iso(instant(summer.date, summer.time, 'UTC'))).toBe('2026-07-14T14:30:00.000Z');
    expect(iso(instant(summer.date, summer.time, 'Africa/Tunis'))).toBe('2026-07-14T13:30:00.000Z');
  });

  it('moves an hour that does not exist forward, and takes the first of two equal hours', () => {
    // Paris, 29 March 2026: 02:00 becomes 03:00
    const gap = at(2026, 3, 29, 2, 30);
    expect(iso(instant(gap.date, gap.time, 'Europe/Paris'))).toBe('2026-03-29T01:30:00.000Z');
    // Paris, 25 October 2026: 03:00 becomes 02:00, so 02:30 comes twice
    const twice = at(2026, 10, 25, 2, 30);
    expect(iso(instant(twice.date, twice.time, 'Europe/Paris'))).toBe('2026-10-25T00:30:00.000Z');
    const after = at(2026, 10, 25, 3, 30);
    expect(iso(instant(after.date, after.time, 'Europe/Paris'))).toBe('2026-10-25T02:30:00.000Z');
  });

  it('gives today in a zone', () => {
    const late = Date.UTC(2026, 11, 4, 23, 30);
    expect(today('UTC', late)).toEqual({ y: 2026, m: 12, d: 4 });
    expect(today('Asia/Tokyo', late)).toEqual({ y: 2026, m: 12, d: 5 });
    expect(today('America/Los_Angeles', late)).toEqual({ y: 2026, m: 12, d: 4 });
  });
});
