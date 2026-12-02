import type { JourneySpec, QuadrantSpec } from '../specs/diagram.ts';
import type { SankeyLink } from '../specs/flow.ts';
import type { Axis, PieSpec, Series } from '../types.ts';
import { cssColor, label, num, styleValue, unquote, warn, type FamilyParser } from './common.ts';

/** `"label" : value` slices; `showData` and the title on the header line are read too. */
export const parsePie: FamilyParser = (header, lines, context) => {
  const data: PieSpec['data'] = [];
  const inline = /\btitle\s+(.+)$/.exec(header);
  if (inline) context.title = unquote(inline[1]);
  for (const { text } of lines) {
    if (text === 'showData') continue;
    if (/^title\b/.test(text)) {
      context.title = unquote(text.slice(5));
      continue;
    }
    const m = /^("[^"]*"|'[^']*'|[^:]+?)\s*:\s*(\S+)$/.exec(text);
    if (!m) return null;
    const value = num(m[2]);
    if (!Number.isFinite(value)) return null;
    if (value < 0) {
      warn(context, 'Negative slices are left out.');
      continue;
    }
    data.push({ name: label(m[1]), value });
  }
  return data.length ? { type: 'pie', data } : null;
};

/** Tasks with a score from 1 to 5 and the people taking part, in sections. */
export const parseJourney: FamilyParser = (_header, lines, context) => {
  const stages: JourneySpec['stages'] = [];
  for (const { text } of lines) {
    if (/^title\b/.test(text)) context.title = unquote(text.slice(5));
    else if (/^section\b/.test(text)) warn(context, 'Sections are left out: the tasks follow each other.');
    else {
      const m = /^(.+?)\s*:\s*(\S+)\s*(?::\s*(.*))?$/.exec(text);
      if (!m) return null;
      const score = num(m[2]);
      if (!Number.isFinite(score)) return null;
      const actors = (m[3] ?? '')
        .split(',')
        .map((a) => label(a))
        .filter(Boolean);
      stages.push({ name: label(m[1]), score, ...(actors.length ? { touchpoints: actors } : {}) });
    }
  }
  return stages.length ? { type: 'journey', stages } : null;
};

/** Axis text `Low --> High`, written `Low → High`. */
function axisText(s: string): string {
  const [a, b] = s.split(/\s*-->\s*/);
  return b ? `${label(a)} → ${label(b)}` : label(a);
}

/** Points from 0 to 1 in four named quadrants; `quadrant-1` is the top right one. */
export const parseQuadrant: FamilyParser = (_header, lines, context) => {
  const q = ['', '', '', ''];
  const spec: QuadrantSpec = { type: 'quadrant', zones: ['', '', '', ''], data: [], xRange: [0, 1], yRange: [0, 1] };
  const classes = new Map<string, string>();
  const pending: { name: string; x: number; y: number; style: string; cls?: string }[] = [];
  for (const { text } of lines) {
    const word = /^\S+/.exec(text)![0];
    const zone = /^quadrant-([1-4])\s+(.*)$/.exec(text);
    if (word === 'title') context.title = unquote(text.slice(5));
    else if (word === 'x-axis') spec.xLabel = axisText(text.slice(6));
    else if (word === 'y-axis') spec.yLabel = axisText(text.slice(6));
    else if (zone) q[Number(zone[1]) - 1] = label(zone[2]);
    else if (word === 'classDef') {
      const m = /^classDef\s+(\S+)\s+(.*)$/.exec(text);
      const color = cssColor(styleValue(m?.[2] ?? '', 'color'));
      if (m && color) classes.set(m[1], color);
    } else {
      const m = /^("[^"]*"|[^:]+?)(?::::([\w-]+))?\s*:\s*\[\s*([^,\]]+)\s*,\s*([^\]]+)\]\s*(.*)$/.exec(text);
      if (!m) return null;
      const x = num(m[3]);
      const y = num(m[4]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      pending.push({ name: label(m[1]), x, y, style: m[5], cls: m[2] });
    }
  }
  for (const p of pending) {
    const color = cssColor(styleValue(p.style, 'color')) ?? (p.cls ? classes.get(p.cls) : undefined);
    spec.data.push({ name: p.name, x: p.x, y: p.y, ...(color ? { color } : {}) });
  }
  // From the top left, clockwise: quadrants 2, 1, 4 and 3.
  spec.zones = [q[1], q[0], q[3], q[2]];
  if (!spec.data.length && q.every((z) => !z)) return null;
  return spec;
};

/** A list such as `[jan, "feb", 3.5]`. */
function list(s: string): string[] | null {
  const m = /^\[(.*)\]$/.exec(s.trim());
  if (!m) return null;
  return (m[1].match(/"[^"]*"|[^,]+/g) ?? []).map((x) => x.trim()).filter(Boolean);
}

/** A number as assistants write it: `412 000` and `1\u202f250` read with their spaces taken away. */
function amount(s: string): number {
  return num(s.replace(/(?<=\d)[\s\u00a0\u202f](?=\d)/g, ''));
}

/** `x-axis "Title" [a, b]`, `y-axis Revenue in euros 0 --> 500 000`: the title and what follows it. */
function axisParts(rest: string): { title?: string; items?: string[]; span?: [number, number] } | null {
  const bracket = rest.indexOf('[');
  if (bracket >= 0) {
    const items = list(rest.slice(bracket));
    if (!items) return null;
    const title = label(rest.slice(0, bracket));
    return { ...(title ? { title } : {}), items };
  }
  const span = /^(.*?)\s*(-?[\d.]+(?:[\s\u00a0\u202f]\d{3})*)\s*-->\s*(-?[\d.]+(?:[\s\u00a0\u202f]\d{3})*)$/.exec(rest);
  if (span) {
    const title = label(span[1]);
    const ends: [number, number] = [amount(span[2]), amount(span[3])];
    if (!ends.every(Number.isFinite)) return null;
    return { ...(title ? { title } : {}), span: ends };
  }
  const title = label(rest);
  return title ? { title } : {};
}

/** Lines that make an XY chart even without its `xychart-beta` header: an `x-axis` and a `bar` or a `line`. */
export function looksLikeXYChart(lines: { text: string }[]): boolean {
  return lines.some((l) => /^x-axis\b/.test(l.text)) && lines.some((l) => /^(bar|line)\b/.test(l.text));
}

/**
 * `xychart-beta`: categories, a value axis, bars and lines. Read as assistants write it too: spaces between the
 * thousands, an unquoted title, and one value per line (`bar 335678 "2023"`), the text naming its category.
 */
export const parseXYChart: FamilyParser = (header, lines, context) => {
  let categories: string[] | null = null;
  let range: [number, number] | null = null;
  let xTitle: string | undefined;
  const axis: Axis = {};
  const series: Series[] = [];
  /** Series built one value per line, and the category of each value. */
  const single = new Map<Series, string[]>();
  for (const { text } of lines) {
    const word = /^\S+/.exec(text)![0];
    const rest = text.slice(word.length).trim();
    if (word === 'title') context.title = label(rest);
    else if (word === 'x-axis' || word === 'y-axis') {
      const parts = axisParts(rest);
      if (!parts) return null;
      if (word === 'x-axis') {
        xTitle = parts.title;
        if (parts.items) categories = parts.items.map(label);
        if (parts.span) range = parts.span;
      } else {
        if (parts.items) return null;
        if (parts.title) axis.title = parts.title;
        if (parts.span) [axis.min, axis.max] = parts.span;
      }
    } else if (word === 'bar' || word === 'line') {
      const bracket = rest.indexOf('[');
      if (bracket >= 0) {
        const values = list(rest.slice(bracket))?.map(amount);
        if (!values || values.some((v) => !Number.isFinite(v))) return null;
        const title = label(rest.slice(0, bracket));
        series.push({
          name: title || `${word === 'bar' ? 'Bars' : 'Line'} ${series.length + 1}`,
          kind: word,
          data: values,
        });
        continue;
      }
      // One value per line: `bar 335 678 "2023"` or `bar "2023" 335678`.
      const m =
        /^(-?[\d.]+(?:[\s\u00a0\u202f]\d{3})*)\s*(?:"([^"]*)"|(\S.*))?$/.exec(rest) ??
        /^(?:"([^"]*)"|(\S+))\s+(-?[\d.]+(?:[\s\u00a0\u202f]\d{3})*)$/.exec(rest);
      if (!m) return null;
      const first = /^-?\d/.test(rest);
      const value = amount(first ? m[1] : m[3]);
      const name = label((first ? (m[2] ?? m[3]) : (m[1] ?? m[2])) ?? '');
      if (!Number.isFinite(value)) return null;
      let target = series.at(-1);
      if (target?.kind !== word || !single.has(target)) {
        target = { name: `${word === 'bar' ? 'Bars' : 'Line'} ${series.length + 1}`, kind: word, data: [] };
        series.push(target);
        single.set(target, []);
      }
      target.data.push(value);
      single.get(target)!.push(name);
    } else return null;
  }
  if (!series.length) return null;
  const count = Math.max(...series.map((s) => s.data.length));
  const named = [...single.values()].find((names) => names.length === count && names.every(Boolean));
  const cats: string[] =
    categories ??
    named ??
    Array.from({ length: count }, (_, i) => {
      if (!range || count < 2) return String(i + 1);
      return String(Number((range[0] + ((range[1] - range[0]) * i) / (count - 1)).toPrecision(6)));
    });
  return {
    type: 'xy',
    categories: cats,
    series,
    ...(Object.keys(axis).length ? { axes: [axis] } : {}),
    ...(xTitle ? { xTitle } : {}),
    ...(/\bhorizontal\b/.test(header) ? { horizontal: true } : {}),
    ...(series.length > 1 ? {} : { legend: false }),
  };
};

/** Splits a CSV line, with "quoted, fields" and "" for a quote. */
function csv(line: string): string[] {
  const out: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      out.push(field);
      field = '';
    } else field += ch;
  }
  out.push(field);
  return out.map((f) => f.trim());
}

/** `sankey-beta`: CSV lines `source,target,value`. */
export const parseSankey: FamilyParser = (_header, lines) => {
  const links: SankeyLink[] = [];
  for (const { text } of lines) {
    const f = csv(text);
    if (f.length !== 3) return null;
    const value = num(f[2]);
    if (!Number.isFinite(value)) return null;
    if (value > 0) links.push({ source: label(f[0]), target: label(f[1]), value });
  }
  return links.length ? { type: 'sankey', links } : null;
};
