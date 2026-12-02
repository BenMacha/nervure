import type { GanttTask } from '../specs/time.ts';
import { label, unquote, warn, type FamilyParser } from './common.ts';

const DAY = 86_400_000;
const TAGS = new Set(['done', 'active', 'crit', 'milestone']);
/** Colour of the tasks marked `crit`. */
const CRITICAL = '#d1495b';
const SETTINGS =
  /^(axisFormat|tickInterval|todayMarker|weekday|weekend|inclusiveEndDates|topAxis|displayMode|click|includes)\b/;

/** Reads a date written in the format of `dateFormat` (YYYY, MM, DD, HH, mm, ss, X, x); NaN when it does not fit. */
export function parseDate(text: string, format: string): number {
  const t = text.trim();
  if (format === 'X') return /^\d+(\.\d+)?$/.test(t) ? Number(t) * 1000 : NaN;
  if (format === 'x') return /^\d+$/.test(t) ? Number(t) : NaN;
  const order: string[] = [];
  const pattern = format.replace(/YYYY|YY|MM|M|DD|D|HH|H|mm|m|ss|s|SSS|[.*+?^${}()|[\]\\]/g, (token) => {
    if (token.length === 1 && /[.*+?^${}()|[\]\\]/.test(token)) return `\\${token}`;
    order.push(token);
    return token === 'YYYY' ? '(\\d{4})' : token === 'SSS' ? '(\\d{3})' : '(\\d{1,2})';
  });
  const m = new RegExp(`^${pattern}$`).exec(t);
  if (!m) {
    const iso = /^\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?$/.test(t) ? Date.parse(t.length === 10 ? `${t}T00:00:00Z` : t) : NaN;
    return iso;
  }
  const part = { year: 1970, month: 1, day: 1, hour: 0, minute: 0, second: 0, ms: 0 };
  order.forEach((token, i) => {
    const v = Number(m[i + 1]);
    if (token === 'YYYY') part.year = v;
    else if (token === 'YY') part.year = 2000 + v;
    else if (token.startsWith('M')) part.month = v;
    else if (token.startsWith('D')) part.day = v;
    else if (token.startsWith('H')) part.hour = v;
    else if (token.startsWith('m')) part.minute = v;
    else if (token === 'SSS') part.ms = v;
    else part.second = v;
  });
  if (part.month < 1 || part.month > 12 || part.day < 1 || part.day > 31) return NaN;
  return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second, part.ms);
}

/** Adds a duration such as `3d`, `1w`, `12h`, `2M`; null when the text is not a duration. */
export function addDuration(from: number, text: string): number | null {
  const m = /^(\d+(?:\.\d+)?)\s*(ms|s|m|h|d|w|M|y)$/.exec(text.trim());
  if (!m) return null;
  const n = Number(m[1]);
  const unit = m[2];
  if (unit === 'M' || unit === 'y') {
    const d = new Date(from);
    if (unit === 'M') d.setUTCMonth(d.getUTCMonth() + Math.round(n));
    else d.setUTCFullYear(d.getUTCFullYear() + Math.round(n));
    return d.getTime();
  }
  const size = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: DAY, w: 7 * DAY }[unit] ?? DAY;
  return from + n * size;
}

interface Raw {
  id: string;
  name: string;
  tags: Set<string>;
  start: string | null;
  end: string;
}

export const parseGantt: FamilyParser = (_header, lines, context) => {
  let format = 'YYYY-MM-DD';
  const raws: Raw[] = [];
  for (const { text } of lines) {
    const word = /^\S+/.exec(text)![0];
    if (word === 'dateFormat') format = text.slice(10).trim() || format;
    else if (word === 'title') context.title = unquote(text.slice(5));
    else if (word === 'section') continue;
    else if (word === 'excludes') warn(context, 'Excluded days are counted: durations run on every day.');
    else if (SETTINGS.test(text)) continue;
    else {
      const colon = text.indexOf(':');
      if (colon <= 0) return null;
      const items = text
        .slice(colon + 1)
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
      const tags = new Set<string>();
      while (items.length && TAGS.has(items[0])) tags.add(items.shift()!);
      if (!items.length || items.length > 3) return null;
      const [id, start, end] =
        items.length === 3 ? items : items.length === 2 ? [null, items[0], items[1]] : [null, null, items[0]];
      raws.push({ id: id ?? `task${raws.length + 1}`, name: label(text.slice(0, colon)), tags, start, end });
    }
  }
  if (!raws.length) return null;

  const byId = new Map(raws.map((r) => [r.id, r]));
  const done = new Map<string, { start: number; end: number }>();
  const busy = new Set<string>();
  /** Start and end of a task, worked out once; null when a date, a duration or a reference is wrong. */
  const solve = (r: Raw, index: number): { start: number; end: number } | null => {
    const known = done.get(r.id);
    if (known) return known;
    if (busy.has(r.id)) return null;
    busy.add(r.id);
    let start: number;
    if (r.start === null) {
      if (index === 0) return null;
      const before = solve(raws[index - 1], index - 1);
      if (!before) return null;
      start = before.end;
    } else if (r.start.startsWith('after ')) {
      const ends = r.start
        .slice(6)
        .trim()
        .split(/\s+/)
        .map((id) => {
          const other = byId.get(id);
          return other ? solve(other, raws.indexOf(other))?.end : undefined;
        });
      if (ends.some((e) => e === undefined)) return null;
      start = Math.max(...(ends as number[]));
    } else start = parseDate(r.start, format);
    if (!Number.isFinite(start)) return null;
    let end: number;
    if (r.end.startsWith('until ')) {
      const other = byId.get(r.end.slice(6).trim());
      const until = other ? solve(other, raws.indexOf(other)) : null;
      if (!until) return null;
      end = until.start;
    } else end = addDuration(start, r.end) ?? parseDate(r.end, format);
    if (!Number.isFinite(end)) return null;
    const out = { start, end: Math.max(start, end) };
    done.set(r.id, out);
    return out;
  };

  const tasks: GanttTask[] = [];
  for (const [i, r] of raws.entries()) {
    const at = solve(r, i);
    if (!at) return null;
    const after = r.start?.startsWith('after ') ? r.start.slice(6).trim().split(/\s+/) : undefined;
    const milestone = r.tags.has('milestone') || at.end === at.start;
    tasks.push({
      id: r.id,
      name: r.name,
      start: at.start,
      ...(milestone ? {} : { end: at.end }),
      ...(r.tags.has('done') ? { progress: 1 } : {}),
      ...(after ? { after } : {}),
      ...(r.tags.has('crit') ? { color: CRITICAL } : {}),
    });
  }
  return { type: 'gantt', tasks };
};
