// Time zones with the Intl API of the platform: no zone data in the package.
import type { PlainDate, PlainTime } from './calendar.ts';

const formats = new Map<string, Intl.DateTimeFormat>();

/** The zone of the browser or the server. */
export const localZone = (): string => new Intl.DateTimeFormat().resolvedOptions().timeZone;

/** `local` becomes the zone of the device; `utc` in any case becomes `UTC`. */
export const resolveZone = (zone: string | undefined): string =>
  !zone || zone === 'local' ? localZone() : zone.toUpperCase() === 'UTC' ? 'UTC' : zone;

/** True when the platform knows the zone (an IANA name such as `Europe/Paris`). */
export function isZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

function format(zone: string): Intl.DateTimeFormat {
  let f = formats.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formats.set(zone, f);
  }
  return f;
}

/** The wall clock of a zone at an instant. */
export function wallClock(epoch: number, zone: string): PlainDate & PlainTime {
  const out: Record<string, number> = {};
  for (const part of format(zone).formatToParts(epoch))
    if (part.type !== 'literal') out[part.type] = Number(part.value);
  return { y: out.year, m: out.month, d: out.day, h: out.hour % 24, mi: out.minute, s: out.second };
}

/** Minutes to add to UTC to get the wall clock of the zone at this instant (Paris in winter: 60). */
export function offsetMinutes(epoch: number, zone: string): number {
  const w = wallClock(epoch, zone);
  return Math.round((Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s) - Math.floor(epoch / 1000) * 1000) / 60_000);
}

/**
 * The instant of a wall clock in a zone. An hour that does not exist (spring change) moves forward;
 * an hour that comes twice (autumn change) takes the first one.
 */
export function instant(date: PlainDate, time: PlainTime, zone: string): number {
  const wall = Date.UTC(date.y, date.m - 1, date.d, time.h, time.mi, time.s);
  const guess = wall - offsetMinutes(wall, zone) * 60_000;
  const later = wall - offsetMinutes(guess, zone) * 60_000;
  // The offset in force three hours earlier: it gives the first of two equal hours when the clock goes back
  const before = offsetMinutes(later - 3 * 3_600_000, zone);
  const earlier = wall - before * 60_000;
  return earlier < later && offsetMinutes(earlier, zone) === before ? earlier : later;
}

/** Today in a zone. */
export function today(zone: string, now: number = Date.now()): PlainDate {
  const w = wallClock(now, zone);
  return { y: w.y, m: w.m, d: w.d };
}

/** `+01:00`, `-05:30`, or `Z` for UTC. */
export function offsetText(epoch: number, zone: string): string {
  const minutes = offsetMinutes(epoch, zone);
  if (zone === 'UTC' || minutes === 0) return zone === 'UTC' ? 'Z' : '+00:00';
  const abs = Math.abs(minutes);
  return `${minutes < 0 ? '-' : '+'}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
}

/** Short name of the zone at an instant, in the language of the reader: `UTC+1`, `CET`, `GMT-5`. */
export function zoneLabel(epoch: number, zone: string, locale: string): string {
  try {
    const parts = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: 'shortOffset' }).formatToParts(epoch);
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? zone;
  } catch {
    return zone;
  }
}
