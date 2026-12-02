import type { EventsSpec } from '../specs/diagram.ts';
import { label, unquote, warn, type FamilyParser } from './common.ts';

/** `period : event : event`, and `: event` lines that add to the period above. */
export const parseTimeline: FamilyParser = (_header, lines, context) => {
  const data: { date: string; events: string[] }[] = [];
  for (const { text } of lines) {
    const word = /^\S+/.exec(text)![0];
    if (word === 'title') {
      context.title = unquote(text.slice(5));
      continue;
    }
    if (word === 'section') {
      warn(context, 'Sections are left out: periods follow each other on one line.');
      continue;
    }
    const parts = text.split(/\s*:\s+|\s+:\s*|:$/);
    if (text.startsWith(':')) {
      const last = data.at(-1);
      if (!last) return null;
      last.events.push(...parts.slice(1).map(label).filter(Boolean));
    } else data.push({ date: label(parts[0]), events: parts.slice(1).map(label).filter(Boolean) });
  }
  if (!data.length) return null;
  return {
    type: 'events',
    data: data.map((d): EventsSpec['data'][number] => ({ date: d.date, text: d.events.join(' · ') })),
  };
};
