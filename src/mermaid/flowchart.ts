import type { FlowShape, FlowchartSpec } from '../specs/diagram.ts';
import { cssColor, label, styleValue, unquote, warn, type FamilyParser } from './common.ts';

type Node = FlowchartSpec['nodes'][number];
type Link = FlowchartSpec['links'][number];

/** Brackets around a label, longest first, and the shape each one gives. */
const BRACKETS: [string, string[], FlowShape][] = [
  ['(((', [')))'], 'circle'],
  ['((', ['))'], 'circle'],
  ['([', ['])'], 'round'],
  ['[[', [']]'], 'box'],
  ['[(', [')]'], 'data'],
  ['{{', ['}}'], 'hexagon'],
  ['[/', ['/]', '\\]'], 'data'],
  ['[\\', ['\\]', '/]'], 'data'],
  ['(', [')'], 'round'],
  ['[', [']'], 'box'],
  ['{', ['}'], 'diamond'],
  ['>', [']'], 'box'],
];

/** Shapes of the `A@{ shape: … }` syntax. */
const NAMED: Record<string, FlowShape> = {
  rounded: 'round',
  event: 'round',
  stadium: 'round',
  pill: 'round',
  terminal: 'round',
  circle: 'circle',
  circ: 'circle',
  'sm-circ': 'circle',
  'small-circle': 'circle',
  'dbl-circ': 'circle',
  'double-circle': 'circle',
  diam: 'diamond',
  diamond: 'diamond',
  decision: 'diamond',
  question: 'diamond',
  hex: 'hexagon',
  hexagon: 'hexagon',
  prepare: 'hexagon',
  cyl: 'data',
  cylinder: 'data',
  database: 'data',
  db: 'data',
  'lean-r': 'data',
  'lean-l': 'data',
  'lean-right': 'data',
  'lean-left': 'data',
  'in-out': 'data',
  'out-in': 'data',
};

const ID = /[\p{L}\p{N}_][\p{L}\p{N}_]*(?:[-.][\p{L}\p{N}_]+)*/uy;
const WORD = /[\p{L}\p{N}_]/u;

/** Splits a line on `;`, outside quotes and brackets. */
function statements(line: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let quote = false;
  let from = 0;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') quote = !quote;
    else if (quote) continue;
    else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth = Math.max(0, depth - 1);
    else if (ch === ';' && depth === 0) {
      out.push(line.slice(from, i));
      from = i + 1;
    }
  }
  out.push(line.slice(from));
  return out.map((s) => s.trim()).filter(Boolean);
}

export const parseFlowchart: FamilyParser = (header, lines, context) => {
  const nodes = new Map<string, Node>();
  const links: Link[] = [];
  const classes = new Map<string, string>();
  const classOf = new Map<string, string>();
  const titles = new Map<string, string>();
  const [head, ...after] = statements(header);
  const dir = /^(?:flowchart|graph)(?:-elk)?\s*(\w*)/i.exec(head)?.[1]?.toUpperCase() ?? '';
  if (dir === 'BT' || dir === 'RL')
    warn(context, `Direction ${dir} is drawn ${dir === 'BT' ? 'top to bottom' : 'left to right'}.`);

  const node = (id: string): Node => {
    let n = nodes.get(id);
    if (!n) {
      n = { id, label: id };
      nodes.set(id, n);
    }
    return n;
  };

  /** Reads a chain such as `A[One] & B --> |yes| C`; false when it is not one. */
  const chain = (s: string): boolean => {
    let p = 0;
    const space = () => {
      while (p < s.length && /\s/.test(s[p])) p++;
    };
    const readNode = (): string | null => {
      space();
      ID.lastIndex = p;
      const m = ID.exec(s);
      if (!m) return null;
      const id = m[0];
      p += id.length;
      const n = node(id);
      if (s.startsWith('@{', p)) {
        const end = s.indexOf('}', p);
        if (end < 0) return null;
        const body = s.slice(p + 2, end);
        p = end + 1;
        const shape = /\bshape\s*:\s*([\w-]+)/.exec(body)?.[1];
        const text = /\blabel\s*:\s*("[^"]*"|'[^']*'|[^,]+)/.exec(body)?.[1];
        if (shape) n.shape = NAMED[shape.toLowerCase()] ?? 'box';
        if (text) n.label = label(text);
      } else {
        const b = BRACKETS.find(([open]) => s.startsWith(open, p));
        if (b) {
          const [open, closers, shape] = b;
          let q = p + open.length;
          let text: string | null = null;
          let end = -1;
          if (/^\s*"/.test(s.slice(q))) {
            const start = s.indexOf('"', q);
            const close = s.indexOf('"', start + 1);
            if (close < 0) return null;
            text = s.slice(start, close + 1);
            q = close + 1;
            while (q < s.length && s[q] === ' ') q++;
            if (closers.some((c) => s.startsWith(c, q))) end = q;
          } else if (open.length === 1 && open !== '>') {
            // One bracket: brackets of the same kind may open and close inside the label.
            let depth = 0;
            for (let i = q; i < s.length; i++) {
              if (s[i] === open) depth++;
              else if (s[i] === closers[0]) {
                if (depth === 0) {
                  end = i;
                  break;
                }
                depth--;
              }
            }
          } else {
            const found = closers.map((c) => s.indexOf(c, q)).filter((i) => i >= 0);
            end = found.length ? Math.min(...found) : -1;
          }
          if (end < 0) return null;
          const closer = closers.find((c) => s.startsWith(c, end))!;
          n.label = label(text ?? s.slice(q, end));
          n.shape = shape;
          p = end + closer.length;
        }
      }
      const cls = /^:::([\w-]+)/.exec(s.slice(p));
      if (cls) {
        classOf.set(id, cls[1]);
        p += cls[0].length;
      }
      return id;
    };
    const readGroup = (): string[] | null => {
      const ids: string[] = [];
      for (;;) {
        const id = readNode();
        if (id === null) return null;
        ids.push(id);
        space();
        if (s[p] !== '&') return ids;
        p++;
      }
    };
    const readLink = (): { label?: string; dashed: boolean; hidden: boolean } | null => {
      space();
      const rest = s.slice(p);
      let text: string | undefined;
      let token: string;
      const plain = /^([<xo]?)(-{2,}|={2,}|-\.+-|~{3,})([>xo]?)/.exec(rest);
      const middle = /^[<xo]?(--|==|-\.)(?![-=.>])/.exec(rest);
      if (middle && (!plain || (plain[2].length === 2 && (!plain[3] || WORD.test(rest[plain[0].length] ?? ''))))) {
        const tail = rest.slice(middle[0].length);
        const close =
          middle[1] === '--'
            ? /^(.+?)\s*(-{2,}>|-{3,}|--[xo](?![\p{L}\p{N}_]))/u.exec(tail)
            : middle[1] === '=='
              ? /^(.+?)\s*(={2,}>|={3,})/.exec(tail)
              : /^(.+?)\s*(\.+-[>xo]?)/.exec(tail);
        if (!close) return null;
        text = close[1];
        token = middle[0] + close[0];
      } else if (plain) {
        token = plain[0];
        if (plain[3] && plain[3] !== '>' && WORD.test(rest[token.length] ?? '')) token = token.slice(0, -1);
      } else return null;
      p += token.length;
      space();
      if (s[p] === '|') {
        const close = s.indexOf('|', p + 1);
        if (close < 0) return null;
        text = s.slice(p + 1, close);
        p = close + 1;
      }
      const t = text === undefined ? '' : label(text);
      return { label: t || undefined, dashed: token.includes('.'), hidden: token.startsWith('~') };
    };

    let from = readGroup();
    if (!from) return false;
    for (;;) {
      space();
      if (p >= s.length) return true;
      const link = readLink();
      if (!link) return false;
      const to = readGroup();
      if (!to) return false;
      if (!link.hidden)
        for (const a of from)
          for (const b of to)
            links.push({
              from: a,
              to: b,
              ...(link.label ? { label: link.label } : {}),
              ...(link.dashed ? { dashed: true } : {}),
            });
      from = to;
    }
  };

  const depth: string[] = [];
  for (const s of [...after, ...lines.flatMap((l) => statements(l.text))]) {
    const word = /^\S+/.exec(s)![0];
    if (word === 'subgraph') {
      const m = /^subgraph\s+([^\s[]+)?\s*(?:\[(.*)\])?\s*$/.exec(s);
      const id = m?.[1] ?? '';
      const title = m?.[2] ?? id;
      if (id && !id.startsWith('"')) titles.set(id, label(title));
      depth.push(id);
      warn(context, 'Subgraphs are drawn as plain nodes, without their frame.');
    } else if (s === 'end') {
      if (!depth.length) return null;
      depth.pop();
    } else if (word === 'direction' || word === 'linkStyle' || word === 'click') {
      continue;
    } else if (word === 'classDef') {
      const m = /^classDef\s+(\S+)\s+(.*)$/.exec(s);
      const fill = cssColor(styleValue(m?.[2] ?? '', 'fill'));
      if (m && fill) for (const name of m[1].split(',')) classes.set(name, fill);
    } else if (word === 'class') {
      const m = /^class\s+(\S+)\s+(\S+)$/.exec(s);
      if (m) for (const id of m[1].split(',')) classOf.set(id, m[2]);
    } else if (word === 'style') {
      const m = /^style\s+(\S+)\s+(.*)$/.exec(s);
      const fill = cssColor(styleValue(m?.[2] ?? '', 'fill'));
      if (m && fill) node(m[1]).color = fill;
    } else if (word === 'title') {
      context.title = unquote(s.slice(5));
    } else if (!chain(s)) return null;
  }
  for (const [id, cls] of classOf) {
    const n = nodes.get(id);
    const fill = classes.get(cls);
    if (n && fill && !n.color) n.color = fill;
  }
  for (const [id, title] of titles) {
    const n = nodes.get(id);
    if (n?.label === id) n.label = title;
  }
  if (!nodes.size) return null;
  return {
    type: 'flowchart',
    direction: dir === 'LR' || dir === 'RL' ? 'right' : 'down',
    nodes: [...nodes.values()],
    links,
  };
};
