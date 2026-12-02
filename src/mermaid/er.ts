import type { ErSpec } from '../specs/diagram.ts';
import { label, unquote, type FamilyParser } from './common.ts';

/** Ends of a relation: `||` exactly one, `|o` zero or one, `}o` zero or more, `}|` one or more. */
const SYMBOLS: Record<string, string> = {
  '||': '1',
  '|o': '0..1',
  'o|': '0..1',
  '}o': '0..n',
  'o{': '0..n',
  '}|': '1..n',
  '|{': '1..n',
};
/** The same ends written in words. */
const WORDS: [RegExp, string][] = [
  [/^(only one|1)$/, '1'],
  [/^(zero or one|one or zero)$/, '0..1'],
  [/^(zero or more|zero or many|many\(0\)|0\+)$/, '0..n'],
  [/^(one or more|one or many|many\(1\)|1\+)$/, '1..n'],
];
const NAME = String.raw`"[^"]+"|[\p{L}\p{N}_-]+(?:\[[^\]]*\])?`;
const SYMBOLIC = new RegExp(
  String.raw`^(${NAME})\s*(\|\||\|o|\}o|\}\|)(--|\.\.)(\|\||o\||o\{|\|\{)\s*(${NAME})\s*:\s*(.+)$`,
  'u',
);
const WORDED = new RegExp(String.raw`^(${NAME})\s+(.+?)\s+(?:optionally\s+)?to\s+(.+?)\s+(${NAME})\s*:\s*(.+)$`, 'u');
const ATTRIBUTE = /^(\S+)\s+(\S+)(?:\s+((?:PK|FK|UK)(?:\s*,\s*(?:PK|FK|UK))*))?(?:\s+"[^"]*")?$/;

const word = (s: string): string | undefined => WORDS.find(([r]) => r.test(s.trim().toLowerCase()))?.[1];

/** Entities with their attributes, and relations named with both ends: `places (1 to 0..n)`. */
export const parseEr: FamilyParser = (_header, lines, context) => {
  const entities = new Map<string, ErSpec['entities'][number]>();
  const relations: ErSpec['relations'] = [];
  const ids = new Map<string, string>();
  /** `p[Person]`: an id and the name shown. */
  const entity = (raw: string): string => {
    const m = /^([^[]+)\[(.*)\]$/.exec(raw.trim());
    const id = unquote(m ? m[1] : raw);
    const e = entities.get(id);
    if (!e) entities.set(id, { name: label(m ? m[2] : id), fields: [] });
    else if (m) e.name = label(m[2]);
    return id;
  };
  let open: ErSpec['entities'][number] | null = null;
  for (const { text } of lines) {
    if (open) {
      if (text === '}') {
        open = null;
        continue;
      }
      const a = ATTRIBUTE.exec(text);
      if (!a) return null;
      open.fields.push(`${a[2]}: ${a[1]}${a[3] ? ` (${a[3].replace(/\s+/g, '')})` : ''}`);
      continue;
    }
    if (/^title\b/.test(text)) {
      context.title = unquote(text.slice(5));
      continue;
    }
    if (/^direction\b/.test(text)) continue;
    const block = /^(.+?)\s*\{\s*(\})?$/.exec(text);
    if (block) {
      const e = entities.get(entity(block[1]))!;
      if (!block[2]) open = e;
      continue;
    }
    const s = SYMBOLIC.exec(text);
    const w = s ? null : WORDED.exec(text);
    let from: string;
    let to: string;
    let ends: [string | undefined, string | undefined];
    let name: string;
    if (s) {
      [from, to, name] = [s[1], s[5], s[6]];
      ends = [SYMBOLS[s[2]], SYMBOLS[s[4]]];
    } else if (w) {
      [from, to, name] = [w[1], w[4], w[5]];
      ends = [word(w[2]), word(w[3])];
      if (!ends[0] || !ends[1]) return null;
    } else if (/^("[^"]+"|[\p{L}\p{N}_-]+(?:\[[^\]]*\])?)$/u.test(text)) {
      entity(text);
      continue;
    } else return null;
    const said = label(name);
    relations.push({
      from: entity(from),
      to: entity(to),
      label: `${said ? `${said} ` : ''}(${ends[0]} to ${ends[1]})`,
    });
  }
  if (open || !entities.size) return null;
  for (const [id, e] of entities) ids.set(id, e.name);
  return {
    type: 'er',
    entities: [...entities.values()],
    relations: relations.map((r) => ({ ...r, from: ids.get(r.from)!, to: ids.get(r.to)! })),
  };
};
