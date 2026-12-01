import { hover, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { AdjacencySpec } from '../../specs/flow.ts';
import { series } from '../shared.ts';

function draw(c: Ctx, s: AdjacencySpec): void {
  const ids = [...new Set(s.nodes.map((n) => n.id))];
  const node = new Map(s.nodes.map((n) => [n.id, n]));
  const n = ids.length;
  if (!n) return;
  const name = (id: string) => node.get(id)?.label ?? id;
  const weight = new Map<string, number>();
  const degree = new Map<string, number>();
  for (const l of s.links) {
    if (!node.has(l.source) || !node.has(l.target)) continue;
    const v = Number.isFinite(l.value) ? l.value! : 1;
    const add = (a: string, b: string) => weight.set(`${a}\u0000${b}`, (weight.get(`${a}\u0000${b}`) ?? 0) + v);
    add(l.source, l.target);
    if (!s.directed && l.source !== l.target) add(l.target, l.source);
    degree.set(l.source, (degree.get(l.source) ?? 0) + 1);
    degree.set(l.target, (degree.get(l.target) ?? 0) + 1);
  }
  const groups = [...new Set(s.nodes.map((x) => x.group ?? ''))];
  const order = s.order ?? 'group';
  if (order === 'name') ids.sort((a, b) => name(a).localeCompare(name(b)));
  else if (order === 'links') ids.sort((a, b) => (degree.get(b) ?? 0) - (degree.get(a) ?? 0));
  else if (order === 'group')
    ids.sort(
      (a, b) =>
        groups.indexOf(node.get(a)?.group ?? '') - groups.indexOf(node.get(b)?.group ?? '') ||
        (degree.get(b) ?? 0) - (degree.get(a) ?? 0),
    );
  const colorOf = (id: string) => {
    const x = node.get(id);
    return c.color(x?.group ?? id, x?.color, x?.group ? groups.indexOf(x.group) : ids.indexOf(id));
  };
  const most = Math.max(1, ...weight.values());
  const F = c.theme.font;
  const widest = Math.max(0, ...ids.map((id) => textWidth(name(id), 11, F)));
  const room = Math.min(c.w * 0.28, c.h * 0.3, widest + 8);
  const side = Math.max(0, Math.min(c.w - room - 2, c.h - room - 2));
  const cell = side / n;
  const L = room + Math.max(0, (c.w - room - side) / 2);
  const T = room;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  svgEl('rect', { x: L, y: T, width: side, height: side, fill: c.theme.grid, 'fill-opacity': 0.35 }, back);
  const every = Math.max(1, Math.ceil(10 / Math.max(1, cell)));
  ids.forEach((id, i) => {
    const p = i * cell;
    svgEl('line', { x1: L, x2: L + side, y1: T + p, y2: T + p, stroke: c.theme.surface, 'stroke-width': 1 }, back);
    svgEl('line', { x1: L + p, x2: L + p, y1: T, y2: T + side, stroke: c.theme.surface, 'stroke-width': 1 }, back);
    if (i % every || room < 14) return;
    const label = fit(name(id), room - 6, 11, F);
    const color = colorOf(id);
    text(c, L - 5, T + p + cell / 2 + 4, label, back, { anchor: 'end', size: 11, fill: color });
    const top = text(c, 0, 0, label, back, { size: 11, fill: color });
    top.setAttribute('transform', `translate(${L + p + cell / 2 + 4} ${T - 5}) rotate(-90)`);
  });
  // A group of nodes is framed on the diagonal.
  if (order === 'group' && groups.length > 1) {
    let from = 0;
    ids.forEach((id, i) => {
      const end = i === n - 1 || (node.get(ids[i + 1])?.group ?? '') !== (node.get(id)?.group ?? '');
      if (!end) return;
      svgEl(
        'rect',
        {
          x: L + from * cell,
          y: T + from * cell,
          width: (i + 1 - from) * cell,
          height: (i + 1 - from) * cell,
          fill: 'none',
          stroke: colorOf(id),
          'stroke-width': 1.5,
          'data-group': node.get(id)?.group ?? '',
        },
        back,
      );
      from = i + 1;
    });
  }
  const g = series(c);
  ids.forEach((a, i) =>
    ids.forEach((b, j) => {
      const v = weight.get(`${a}\u0000${b}`);
      if (v === undefined) return;
      const ga = node.get(a)?.group;
      const color = ga !== undefined && ga === node.get(b)?.group ? colorOf(a) : c.theme.muted;
      const e = svgEl(
        'rect',
        {
          x: L + j * cell + 0.5,
          y: T + i * cell + 0.5,
          width: Math.max(0, cell - 1),
          height: Math.max(0, cell - 1),
          fill: color,
          'fill-opacity': 0.25 + 0.75 * Math.min(1, Math.abs(v) / most),
          'data-source': a,
          'data-target': b,
        },
        g,
      );
      if (c.anim) c.animate(e, [{ opacity: 0 }, { opacity: 1 }], 300, Math.min(900, (i + j) * 25));
      hover(
        c,
        e,
        (x, y) => {
          e.setAttribute('stroke', c.theme.strong);
          c.tip(x, y, `${name(a)} ${s.directed ? '→' : '—'} ${name(b)}`, [{ color, name: '', value: c.fmt(v) }]);
        },
        () => e.removeAttribute('stroke'),
      );
    }),
  );
}

export const adjacency: ChartDefinition<AdjacencySpec> = {
  draw,
  describe: (s) => `${s.nodes.length} nodes, ${s.links.length} links`,
  table: (s) => [['Source', 'Target', 'Value'], ...s.links.map((l) => [l.source, l.target, l.value ?? 1])],
};
