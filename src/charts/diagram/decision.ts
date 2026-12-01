import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { DecisionNode, DecisionSpec } from '../../specs/diagram.ts';
import { appear, grow, series, tips, trace } from '../shared.ts';
import { scaled } from './scaled.ts';

interface Placed {
  node: DecisionNode;
  kind: 'decision' | 'chance' | 'end';
  depth: number;
  row: number;
  /** Expected value: the best branch of a decision, the average of a chance, weighted by the probabilities. */
  value: number;
  kids: Placed[];
  best?: Placed;
  parent?: Placed;
}

const kindOf = (n: DecisionNode): Placed['kind'] =>
  n.kind ?? (!n.children?.length ? 'end' : n.children.some((k) => k.probability !== undefined) ? 'chance' : 'decision');

/** Places the tree, a row per outcome, and rolls the values back from the outcomes to the root. */
export function rollBack(root: DecisionNode): { nodes: Placed[]; rows: number; depth: number } {
  const seen = new Set<DecisionNode>();
  const nodes: Placed[] = [];
  let rows = 0;
  let depth = 0;
  const walk = (node: DecisionNode, d: number, parent?: Placed): Placed => {
    seen.add(node);
    const me: Placed = { node, kind: kindOf(node), depth: d, row: 0, value: 0, kids: [], parent };
    nodes.push(me);
    depth = Math.max(depth, d);
    me.kids = d < 32 ? (node.children ?? []).filter((k) => !seen.has(k)).map((k) => walk(k, d + 1, me)) : [];
    if (!me.kids.length) {
      me.kind = 'end';
      me.row = rows++;
      me.value = Number.isFinite(node.value) ? node.value! : 0;
    } else {
      me.row = (me.kids[0].row + me.kids[me.kids.length - 1].row) / 2;
      const gain = (k: Placed) => k.value - (k.node.cost ?? 0);
      if (me.kind === 'chance') {
        const total = me.kids.reduce((t, k) => t + (k.node.probability ?? 0), 0) || 1;
        me.value = me.kids.reduce((t, k) => t + ((k.node.probability ?? 1 / me.kids.length) / total) * gain(k), 0);
      } else {
        me.best = me.kids.reduce((a, b) => (gain(b) > gain(a) ? b : a));
        me.value = gain(me.best);
      }
    }
    return me;
  };
  walk(root, 0);
  return { nodes, rows, depth };
}

function draw(c0: Ctx, s: DecisionSpec): void {
  const t = rollBack(s.root);
  const F = c0.theme.font;
  const ends = Math.min(
    150,
    20 + Math.max(0, ...t.nodes.filter((p) => p.kind === 'end').map((p) => textWidth(c0.fmt(p.value), 12, F))),
  );
  const c = scaled(c0, (t.depth || 1) * 130 + ends, t.rows * 34 + 10);
  const left = Math.min(c.w * 0.2, 8 + textWidth(c.fmt(t.nodes[0]?.value ?? 0), 10, F) / 2);
  const step = (c.w - ends - left - 6) / Math.max(1, t.depth);
  const gap = (c.h - 6) / Math.max(1, t.rows);
  const x = (d: number) => left + d * step;
  const y = (r: number) => 3 + (r + 0.5) * gap;
  const size = Math.max(6, Math.min(11, gap * 0.3));
  const onBest = (p: Placed): boolean =>
    !p.parent || ((p.parent.kind !== 'decision' || p.parent.best === p) && onBest(p.parent));
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  t.nodes.forEach((p) => {
    if (!p.parent) return;
    const x0 = x(p.parent.depth) + size;
    const x1 = x(p.depth) - (p.kind === 'end' ? 0 : size);
    const bend = x0 + Math.min(16, step * 0.15);
    const y0 = y(p.parent.row);
    const y1 = y(p.row);
    const cut = p.parent.kind === 'decision' && p.parent.best !== p;
    const color = onBest(p) ? c.color('best', undefined, 2) : c.theme.muted;
    const e = svgEl(
      'path',
      {
        d: `M${x0} ${y0}L${bend} ${y1}H${x1}`,
        fill: 'none',
        stroke: color,
        'stroke-width': onBest(p) ? 2.4 : 1.3,
        'stroke-dasharray': cut ? '5 4' : undefined,
        'data-best': String(onBest(p)),
      },
      links,
    );
    trace(c, e, p.depth * 220, 500);
    const room = x1 - bend - 6;
    const name = fit(p.node.name, room, 11, F);
    if (room > 24) {
      const label = text(c, bend + 4, y1 - 5, name, links, { size: 11, fill: c.theme.strong });
      appear(c, label, p.depth * 220 + 200);
    }
    const under = [
      p.node.probability !== undefined ? `p = ${Math.round(p.node.probability * 1000) / 10} %` : '',
      p.node.cost ? `−${c.fmt(p.node.cost)}` : '',
    ]
      .filter(Boolean)
      .join('  ');
    if (under && room > 24 && gap > 26)
      appear(
        c,
        text(c, bend + 4, y1 + 13, fit(under, room, 10, F), links, { size: 10, fill: c.theme.muted }),
        p.depth * 220 + 200,
      );
  });
  t.nodes.forEach((p) => {
    const cx = x(p.depth);
    const cy = y(p.row);
    const best = onBest(p);
    const color =
      p.kind === 'decision'
        ? c.color('decision', undefined, 0)
        : p.kind === 'chance'
          ? c.color('chance', undefined, 3)
          : best
            ? c.color('best', undefined, 2)
            : c.theme.muted;
    const e = svgEl('g', { 'data-kind': p.kind, 'data-series': p.node.name }, g);
    if (p.kind === 'decision')
      svgEl('rect', { x: cx - size, y: cy - size, width: size * 2, height: size * 2, rx: 2, fill: color }, e);
    else if (p.kind === 'chance') svgEl('circle', { cx, cy, r: size, fill: color }, e);
    else {
      svgEl('path', { d: `M${cx} ${cy}L${cx + size * 1.3} ${cy - size * 0.8}V${cy + size * 0.8}Z`, fill: color }, e);
      text(c, cx + size * 1.3 + 6, cy + 4, c.fmt(p.value), e, {
        size: 12,
        weight: best ? 700 : 400,
        fill: best ? c.theme.strong : c.theme.label,
      });
    }
    if (p.kind !== 'end' && gap > 22) {
      const v = text(c, cx, cy + size + 13, fit(c.fmt(p.value), step * 0.9, 10, F), e, {
        anchor: 'middle',
        size: 10,
        weight: 700,
        fill: color,
      });
      v.setAttribute('paint-order', 'stroke');
      v.setAttribute('stroke', c.theme.surface);
      v.setAttribute('stroke-width', '3');
    }
    grow(c, e, cx, cy, '', p.depth * 220, 350);
    tips(c, e, p.node.name, [
      { color, name: p.kind === 'end' ? 'Value' : 'Expected value', value: c.fmt(p.value) },
      ...(p.best ? [{ color: c.color('best', undefined, 2), name: 'Best choice', value: p.best.node.name }] : []),
    ]);
  });
}

const rows = (s: DecisionSpec): Cell[][] =>
  rollBack(s.root).nodes.map((p) => [
    p.parent?.node.name ?? '',
    p.node.name,
    p.kind,
    p.node.probability ?? null,
    p.node.cost ?? null,
    Math.round(p.value * 100) / 100,
  ]);

export const decision: ChartDefinition<DecisionSpec> = {
  draw,
  describe: (s) => {
    const r = rollBack(s.root).nodes[0];
    return `${s.root.name}: ${r.best ? `best choice ${r.best.node.name}, ` : ''}expected value ${Math.round(r.value * 100) / 100}`;
  },
  table: (s) => [['Parent', 'Node', 'Kind', 'Probability', 'Cost', 'Expected value'], ...rows(s)],
};
