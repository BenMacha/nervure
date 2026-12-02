import type { KanbanSpec } from '../specs/diagram.ts';
import type { TreeNode } from '../types.ts';
import { label, unquote, warn, type FamilyParser, type Line } from './common.ts';

const SHAPED = /^([\p{L}\p{N}_-]*)(\(\((.*)\)\)|\)\)(.*)\(\(|\((.*)\)|\[(.*)\]|\{\{(.*)\}\}|\)(.*)\()$/su;

/** The text of a mindmap or Kanban node: `id[text]`, `id((text))`, `id{{text}}`… or the bare text. */
export function nodeText(text: string): string {
  const t = text.replace(/:::[\w\s-]+$/, '').trim();
  const m = SHAPED.exec(t);
  if (!m) return label(t);
  return label(m.slice(3).find((x) => x !== undefined) ?? '');
}

interface Branch {
  text: string;
  children: Branch[];
}

/** Lines in a tree by their indentation: a line goes under the last line less indented than itself. */
function tree(lines: Line[]): Branch[] {
  const root: Branch[] = [];
  const stack: { indent: number; children: Branch[] }[] = [{ indent: -1, children: root }];
  for (const { text, indent } of lines) {
    while (stack.length > 1 && stack.at(-1)!.indent >= indent) stack.pop();
    const node: Branch = { text, children: [] };
    stack.at(-1)!.children.push(node);
    stack.push({ indent, children: node.children });
  }
  return root;
}

export const parseMindmap: FamilyParser = (_header, lines, context) => {
  const kept = lines.filter((l) => {
    if (l.text.startsWith('::icon(') || l.text.startsWith(':::')) {
      warn(context, 'Icons and classes are left out.');
      return false;
    }
    return true;
  });
  const roots = tree(kept);
  if (!roots.length) return null;
  const convert = (n: Branch): TreeNode => ({
    name: nodeText(n.text),
    ...(n.children.length ? { children: n.children.map(convert) } : {}),
  });
  if (roots.length > 1) warn(context, 'A mindmap has one root: the other top-level nodes are put under it.');
  const root = convert(roots[0]);
  const others = roots.slice(1).map(convert);
  if (others.length) root.children = [...(root.children ?? []), ...others];
  return { type: 'mindmap', root };
};

/** `@{ assigned: 'Ali', ticket: T-12, priority: 'High' }` after a card. */
function metadata(text: string): { text: string; fields: Record<string, string> } {
  const at = text.indexOf('@{');
  if (at < 0 || !text.trimEnd().endsWith('}')) return { text, fields: {} };
  const fields: Record<string, string> = {};
  const body = text.slice(at + 2, text.lastIndexOf('}'));
  for (const m of body.matchAll(/([\w-]+)\s*:\s*("[^"]*"|'[^']*'|[^,]+)/g)) fields[m[1]] = unquote(m[2].trim());
  return { text: text.slice(0, at), fields };
}

export const parseKanban: FamilyParser = (_header, lines) => {
  const columns: KanbanSpec['columns'] = [];
  const cards = (nodes: Branch[]): KanbanSpec['columns'][number]['cards'] =>
    nodes.flatMap((n) => {
      const { text, fields } = metadata(n.text);
      const tag = fields.ticket ?? fields.priority;
      return [
        {
          title: nodeText(text),
          ...(tag ? { tag } : {}),
          ...(fields.assigned ? { owner: fields.assigned } : {}),
        },
        ...cards(n.children),
      ];
    });
  for (const n of tree(lines)) columns.push({ name: nodeText(metadata(n.text).text), cards: cards(n.children) });
  if (!columns.length) return null;
  return { type: 'kanban', columns };
};
