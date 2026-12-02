import type { SequenceSpec } from '../specs/diagram.ts';
import { label, unquote, warn, type FamilyParser } from './common.ts';

const BLOCKS = /^(loop|alt|else|opt|par|and|critical|option|break|rect|box)\b/;
const MESSAGE = /^(.+?)\s*(<<-->>|<<->>|-->>|->>|-->|->|--x|-x|--\)|-\))\s*([+-]?)\s*([^:]+?)\s*:(.*)$/;

export const parseSequence: FamilyParser = (_header, lines, context) => {
  const names = new Map<string, string>();
  const messages: SequenceSpec['messages'] = [];
  let numbered = false;
  let depth = 0;
  const actor = (id: string): string => {
    const key = unquote(id);
    let name = names.get(key);
    if (name === undefined) {
      // A name used by its alias, such as `participant "Web App" as W` then `W->>API`.
      name = label(key);
      if (![...names.values()].includes(name)) names.set(key, name);
    }
    return name;
  };
  for (const { text } of lines) {
    const word = /^\S+/.exec(text)![0];
    const who = /^(?:create\s+)?(participant|actor)\s+(.+?)(?:\s+as\s+(.+))?$/.exec(text);
    if (who) {
      const id = unquote(who[2]);
      if (!names.has(id)) names.set(id, label(who[3] ?? id));
      continue;
    }
    if (BLOCKS.test(text)) {
      if (!['else', 'and', 'option'].includes(word)) depth++;
      warn(context, 'Loops, alternatives and boxes are drawn as plain messages.');
      continue;
    }
    if (text === 'end') {
      if (!depth) return null;
      depth--;
      continue;
    }
    if (word === 'autonumber') {
      numbered = true;
      continue;
    }
    if (/^note\b/i.test(text)) {
      warn(context, 'Notes are left out.');
      continue;
    }
    if (/^(activate|deactivate|destroy|links?|properties|details)\b/.test(text)) continue;
    if (word === 'title') {
      context.title = unquote(text.replace(/^title\s*:?\s*/, ''));
      continue;
    }
    const m = MESSAGE.exec(text);
    if (!m) return null;
    const from = actor(m[1]);
    const to = actor(m[4]);
    const said = label(m[5]);
    messages.push({
      from,
      to,
      text: numbered ? `${messages.length + 1}. ${said}`.trim() : said,
      ...(m[2].startsWith('--') || m[2].startsWith('<<--') ? { dashed: true } : {}),
    });
  }
  if (!names.size) return null;
  return { type: 'sequence', actors: [...new Set(names.values())], messages };
};
