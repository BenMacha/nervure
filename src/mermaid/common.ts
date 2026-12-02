import type { ChartSpec } from '../types.ts';

/** A line of the diagram, without its comments and its indentation. */
export interface Line {
  text: string;
  /** Spaces before the text, a tab counting four. */
  indent: number;
}

/** What a family parser fills while it reads. */
export interface Context {
  warnings: string[];
  /** The title written in the diagram (`title …`), shown above the chart. */
  title?: string;
}

/** Reads the lines after the header; null when a line is not understood. */
export type FamilyParser = (header: string, lines: Line[], context: Context) => ChartSpec | null;

/** Adds a warning once. */
export function warn(context: Context, message: string): void {
  if (!context.warnings.includes(message)) context.warnings.push(message);
}

export interface Prepared {
  lines: Line[];
  title?: string;
  accTitle?: string;
  accDescr?: string;
}

/**
 * Takes away what is around the diagram: a Markdown fence, the front matter (its `title` is kept),
 * `%%{init}%%` directives, `%%` comments, blank lines, and the accessibility lines (`accTitle`, `accDescr`).
 */
export function prepare(source: string): Prepared {
  let text = source.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  text = text.replace(/%%\{[\s\S]*?\}%%/g, '');
  let rows = text.split('\n');
  const first = rows.findIndex((r) => r.trim() !== '');
  if (first >= 0 && /^\s*(`{3,}|~{3,})\s*\{?\s*mermaid\b[^`]*$/i.test(rows[first])) {
    const fence = /^\s*(`{3,}|~{3,})/.exec(rows[first])![1];
    rows = rows.slice(first + 1);
    const close = rows.findIndex((r) => r.trim().startsWith(fence));
    if (close >= 0) rows = rows.slice(0, close);
  }
  const out: Prepared = { lines: [] };
  const start = rows.findIndex((r) => r.trim() !== '');
  if (start >= 0 && rows[start].trim() === '---') {
    const end = rows.findIndex((r, i) => i > start && r.trim() === '---');
    if (end > start) {
      for (const r of rows.slice(start + 1, end)) {
        const m = /^title\s*:\s*(.+)$/.exec(r.trim());
        if (m) out.title = unquote(m[1].trim());
      }
      rows = rows.slice(end + 1);
    }
  }
  let description: string[] | null = null;
  for (const raw of rows) {
    const trimmed = raw.trim();
    if (description) {
      if (trimmed.startsWith('}')) {
        out.accDescr = description.join(' ').trim();
        description = null;
      } else if (trimmed) description.push(trimmed);
      continue;
    }
    if (!trimmed || trimmed.startsWith('%%')) continue;
    const acc = /^acc(Title|Descr)\s*:\s*(.*)$/.exec(trimmed);
    if (acc) {
      if (acc[1] === 'Title') out.accTitle = acc[2].trim();
      else out.accDescr = acc[2].trim();
      continue;
    }
    if (/^accDescr\s*\{/.test(trimmed)) {
      const rest = trimmed.replace(/^accDescr\s*\{/, '');
      if (rest.includes('}')) out.accDescr = rest.slice(0, rest.indexOf('}')).trim();
      else description = rest.trim() ? [rest.trim()] : [];
      continue;
    }
    const lead = /^[ \t]*/.exec(raw)![0];
    out.lines.push({ text: trimmed, indent: lead.length + 3 * (lead.split('\t').length - 1) });
  }
  return out;
}

/** Takes away the quotes around a text. */
export function unquote(s: string): string {
  const t = s.trim();
  if (t.length >= 2 && ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))))
    return t.slice(1, -1);
  return t;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hash: '#' };

/** A label as plain text: quotes, Markdown strings, line breaks, tags and character codes resolved. */
export function label(s: string): string {
  let t = unquote(s);
  if (t.length >= 2 && t.startsWith('`') && t.endsWith('`')) t = t.slice(1, -1).replace(/\*\*|__|\*/g, '');
  t = t.replace(/<br\s*\/?>/gi, ' ').replace(/<\/?[a-z][^<>]*>/gi, '');
  t = t.replace(/[#&](\w+);/g, (all, code: string) => {
    if (/^\d+$/.test(code)) return String.fromCodePoint(Number(code));
    if (/^x[0-9a-f]+$/i.test(code)) return String.fromCodePoint(parseInt(code.slice(1), 16));
    return ENTITIES[code.toLowerCase()] ?? all;
  });
  return t.replace(/\\n/g, ' ').replace(/\s+/g, ' ').trim();
}

/** A CSS colour given in a `style` or `classDef` line, or undefined. */
export function cssColor(s: string | undefined): string | undefined {
  if (!s) return undefined;
  const t = s.trim();
  return /^(#[0-9a-f]{3,8}|[a-z]+|(rgb|hsl)a?\([^()]*\))$/i.test(t) ? t : undefined;
}

/** The value of a property in a `fill:#f96,stroke:#333` list. */
export function styleValue(list: string, name: string): string | undefined {
  for (const part of list.split(/[,;]/)) {
    const [k, v] = part.split(':');
    if (k?.trim() === name && v !== undefined) return v.trim();
  }
  return undefined;
}

/** A number written in the diagram, or NaN. */
export function num(s: string): number {
  const t = s.trim();
  return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? Number(t) : NaN;
}
