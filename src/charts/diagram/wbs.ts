import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { WbsNode, WbsSpec } from '../../specs/diagram.ts';
import { grow, series, tips, trace } from '../shared.ts';
import { scaled, walkTree } from './scaled.ts';

interface Part {
  node: WbsNode;
  code: string;
  depth: number;
  parent?: Part;
  color: string;
}

/** Every part with its code: 1, 1.1, 1.2… The root has none. */
function parts(root: WbsNode, color: (n: WbsNode, i: number) => string = () => ''): Part[] {
  const out: Part[] = [];
  const at = new Map<WbsNode, Part>();
  walkTree(root, (n, depth, parent) => {
    const up = parent ? at.get(parent) : undefined;
    const i = parent ? (parent.children ?? []).indexOf(n) : 0;
    const p: Part = {
      node: n,
      depth,
      parent: up,
      code: up ? (up.code ? `${up.code}.${i + 1}` : String(i + 1)) : '',
      color: depth === 1 ? color(n, i) : (up?.color ?? color(n, 0)),
    };
    at.set(n, p);
    out.push(p);
  });
  return out;
}

/** The root on top, the main parts in a row, and what each holds in a list under it. */
function draw(c0: Ctx, s: WbsSpec): void {
  const all = parts(s.root, (n, i) => c0.color(n.name, n.color, i));
  const tops = all.filter((p) => p.depth === 1);
  const cols = Math.max(1, tops.length);
  const below = (t: Part) => all.filter((p) => p.depth > 1 && p.code.startsWith(`${t.code}.`));
  const deepest = Math.max(0, ...tops.map((t) => below(t).length));
  const c = scaled(c0, cols * 128, 120 + deepest * 32);
  const F = c.theme.font;
  const colW = c.w / cols;
  const boxW = Math.min(170, colW - 14);
  const rowH = Math.min(36, Math.max(18, (c.h - 4) / (deepest + 2.6)));
  const boxH = Math.max(14, rowH - 8);
  const r0 = { x: c.w / 2, y: 2 + boxH / 2 };
  const y1 = r0.y + rowH * 1.6;
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  const place = new Map<Part, { x: number; y: number; w: number }>();
  place.set(all[0], { x: r0.x, y: r0.y, w: Math.min(c.w - 8, boxW * 1.3) });
  tops.forEach((t, i) => {
    const x = (i + 0.5) * colW;
    place.set(t, { x, y: y1, w: boxW });
    below(t).forEach((p, k) => {
      const indent = Math.min(16, boxW * 0.1) * (p.depth - 1);
      const w = boxW - indent;
      place.set(p, { x: x - boxW / 2 + indent + w / 2, y: y1 + (k + 1) * rowH, w });
    });
  });
  const line = (d: string, delay: number) =>
    trace(c, svgEl('path', { d, fill: 'none', stroke: c.theme.muted, 'stroke-width': 1.3 }, links), delay, 400);
  if (tops.length) {
    const mid = (r0.y + boxH / 2 + y1 - boxH / 2) / 2;
    line(`M${r0.x} ${r0.y + boxH / 2}V${mid}`, 0);
    line(`M${place.get(tops[0])!.x} ${mid}H${place.get(tops[tops.length - 1])!.x}`, 150);
    tops.forEach((t) => line(`M${place.get(t)!.x} ${mid}V${y1 - boxH / 2}`, 300));
  }
  // Elbow from the left side of a parent down to the left side of each child.
  all.forEach((p) => {
    if (p.depth < 2 || !p.parent) return;
    const a = place.get(p.parent);
    const b = place.get(p);
    if (!a || !b) return;
    const x = a.x - a.w / 2 + Math.min(8, a.w * 0.06);
    line(`M${x} ${a.y + boxH / 2}V${b.y}H${b.x - b.w / 2}`, 300 + p.depth * 150);
  });
  all.forEach((p, i) => {
    const at = place.get(p);
    if (!at) return;
    const e = svgEl('g', { 'data-series': p.node.name, 'data-code': p.code }, g);
    const color = p.depth ? p.color : c.theme.strong;
    const x = at.x - at.w / 2;
    const y = at.y - boxH / 2;
    svgEl(
      'rect',
      {
        x,
        y,
        width: at.w,
        height: boxH,
        rx: 5,
        fill: p.depth < 2 ? color : c.theme.surface,
        'fill-opacity': p.depth < 2 ? 1 : undefined,
        stroke: color,
        'stroke-width': 1.3,
      },
      e,
    );
    const done = p.node.done;
    if (done !== undefined && Number.isFinite(done))
      svgEl(
        'rect',
        {
          x: x + 3,
          y: y + boxH - 4,
          width: Math.max(0, (at.w - 6) * Math.min(1, Math.max(0, done))),
          height: 2,
          rx: 1,
          fill: p.depth < 2 ? c.theme.surface : color,
          'fill-opacity': 0.9,
        },
        e,
      );
    const ink = p.depth < 2 ? c.theme.surface : c.theme.strong;
    const size = boxH < 20 ? 10 : 11;
    const codeW = p.code ? Math.min(at.w * 0.45, p.code.length * size * 0.62 + 8) : 0;
    if (p.code) text(c, x + 6, at.y + size * 0.36, p.code, e, { size, weight: 700, fill: p.depth < 2 ? ink : color });
    text(c, p.code ? x + 6 + codeW : at.x, at.y + size * 0.36, fit(p.node.name, at.w - codeW - 12, size, F), e, {
      size,
      anchor: p.code ? 'start' : 'middle',
      weight: p.depth < 2 ? 700 : 400,
      fill: ink,
    });
    grow(c, e, at.x, at.y, '', Math.min(900, p.depth * 200 + i * 15), 350);
    tips(
      c,
      e,
      `${p.code ? `${p.code} ` : ''}${p.node.name}`,
      done !== undefined ? [{ color, name: 'Done', value: `${Math.round(done * 100)} %` }] : [],
    );
  });
}

export const wbs: ChartDefinition<WbsSpec> = {
  draw,
  describe: (s) => `${s.root.name}: ${(s.root.children ?? []).map((k) => k.name).join(', ')}`,
  table: (s) => [['Code', 'Name', 'Done'], ...parts(s.root).map((p) => [p.code, p.node.name, p.node.done ?? null])],
};
