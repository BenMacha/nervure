import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Flow3DSpec } from '../../specs/3d.ts';
import { appear, grow, percent } from '../shared.ts';
import {
  behind,
  camera,
  mark,
  nothing,
  outline,
  paint,
  prism,
  rect,
  shade,
  turnable,
  viewOf,
  type Vec,
} from './space.ts';

const view = (c: Ctx, s: Flow3DSpec) => viewOf(c, s, 0, 48, 10, 89);
/** Height of a block, thickness of a ribbon. */
const BLOCK = 0.16;
const BAND = 0.035;
const smooth = (t: number) => t * t * (3 - 2 * t);

interface Node {
  name: string;
  stage: number;
  value: number;
  color: string;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** Where the next ribbon leaves or arrives, from the far edge. */
  out: number;
  in: number;
}

function draw(c: Ctx, s: Flow3DSpec): void {
  const links = (s.links ?? []).filter(
    (l) =>
      l && l.source !== l.target && Number.isFinite(l.value) && l.value > 0 && l.source != null && l.target != null,
  );
  if (!links.length) {
    nothing(c);
    return;
  }
  const names: string[] = [];
  for (const l of links) for (const n of [l.source, l.target]) if (!names.includes(n)) names.push(n);
  // a stage is the longest way from a source; a loop stops growing after as many passes as there are nodes
  const stage = new Map(names.map((n) => [n, 0]));
  for (const _ of names) {
    let moved = false;
    for (const l of links) {
      const next = stage.get(l.source)! + 1;
      if (next > stage.get(l.target)! && next < names.length) {
        stage.set(l.target, next);
        moved = true;
      }
    }
    if (!moved) break;
  }
  const stages = Math.max(...stage.values()) + 1;
  const sum = (n: string, key: 'source' | 'target') =>
    links.filter((l) => l[key] === n).reduce((t, l) => t + l.value, 0);
  const W = Math.max(2.4, stages * 1.1);
  const D = Math.max(2, W * 0.5);
  const bw = 0.14;
  const nodes = new Map<string, Node>();
  names.forEach((name, i) => {
    const st = stage.get(name)!;
    const x0 = stages > 1 ? (st / (stages - 1)) * (W - bw) : (W - bw) / 2;
    nodes.set(name, {
      name,
      stage: st,
      value: Math.max(sum(name, 'source'), sum(name, 'target')),
      color: c.color(name, s.colors?.[name], i),
      x0,
      x1: x0 + bw,
      y0: 0,
      y1: 0,
      out: 0,
      in: 0,
    });
  });
  const columns = Array.from({ length: stages }, (_, k) => [...nodes.values()].filter((n) => n.stage === k));
  const gap = D * 0.07;
  const scale = Math.min(
    ...columns.map(
      (col) =>
        (D - gap * (col.length - 1)) /
        Math.max(
          1e-9,
          col.reduce((t, n) => t + n.value, 0),
        ),
    ),
  );
  for (const col of columns) {
    const used = col.reduce((t, n) => t + n.value * scale, 0) + gap * (col.length - 1);
    // the first node of a column is the farthest, as the first is at the top of a flat Sankey
    let y = D - (D - used) / 2;
    for (const n of col) {
      n.y1 = y;
      n.y0 = y - n.value * scale;
      y = n.y0 - gap;
    }
  }
  const small = c.w < 150 || c.h < 90;
  const F = c.theme.font;
  // room for the names of the first and of the last column
  const side = (list: Node[]) =>
    small ? 6 : Math.min(c.w * 0.2, 14 + Math.max(0, ...list.map((n) => textWidth(fit(n.name, 110, 11, F), 11, F))));
  const room = Math.max(side(columns[0]), side(columns[stages - 1]));
  const v = view(c, s);
  const cam = camera(
    v,
    [0, W, 0, D, 0, BLOCK],
    {
      x: room,
      y: small ? 4 : s.rotate ? 34 : 20,
      w: Math.max(1, c.w - 2 * room),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 44 : 30)),
    },
    !!s.rotate,
  );
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const node = (n: string) => nodes.get(n)!;
  // ribbons leave and arrive in the order of the nodes at their other end, so that they cross as little as can be
  const centre = (n: Node) => (n.y0 + n.y1) / 2;
  const ribbons = links
    .map((l, index) => ({ l, index, from: node(l.source), to: node(l.target), w: l.value * scale, a: 0, b: 0 }))
    .filter((r) => r.to.x0 > r.from.x0);
  for (const r of [...ribbons].sort((p, q) => centre(q.to) - centre(p.to))) {
    r.a = r.from.y1 - r.from.out;
    r.from.out += r.w;
  }
  for (const r of [...ribbons].sort((p, q) => centre(q.from) - centre(p.from))) {
    r.b = r.to.y1 - r.to.in;
    r.to.in += r.w;
  }
  const STEPS = 24;
  const drawn = ribbons
    .map((r) => {
      const [xa, xb] = [r.from.x1, r.to.x0];
      const far: Vec[] = [];
      for (let k = 0; k <= STEPS; k++) {
        const t = k / STEPS;
        far.push([xa + (xb - xa) * t, r.a + (r.b - r.a) * smooth(t), BAND]);
      }
      const near: Vec[] = far.map(([x, y, z]) => [x, y - r.w, z]);
      const mid = far[STEPS / 2];
      return { r, far, near, deep: cam.depth(mid[0], mid[1] - r.w / 2, 0) };
    })
    .sort((p, q) => p.deep - q.deep);
  const flows = svgEl('g', { 'data-part': 'flows', 'fill-opacity': 0.82 }, g);
  const shapes = new Map<number, SVGGElement>();
  for (const { r, far, near } of drawn) {
    const one = svgEl('g', { 'data-series': `${r.l.source} → ${r.l.target}` }, flows);
    const color = r.from.color;
    // the edges of the ribbon, each piece where it turns to the eye
    for (const [edge, side] of [
      [near, 1],
      [far, -1],
    ] as const)
      for (let k = 0; k < STEPS; k++) {
        const [p, q] = [edge[k], edge[k + 1]];
        const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
        const len = Math.hypot(dx, dy) || 1;
        const n: Vec = [(side * dy) / len, (-side * dx) / len, 0];
        if (!cam.facing(n)) continue;
        const fill = shade(color, cam.tone(n));
        svgEl(
          'path',
          {
            d: outline([cam.at(p[0], p[1], 0), cam.at(q[0], q[1], 0), cam.at(...q), cam.at(...p)]),
            fill,
            stroke: fill,
            'stroke-width': 0.4,
          },
          one,
        );
      }
    svgEl(
      'path',
      {
        d: outline([...far, ...[...near].reverse()].map((p) => cam.at(...p))),
        fill: shade(color, cam.tone([0, 0, 1]) + 0.12),
        stroke: shade(color, -0.1),
        'stroke-width': 0.5,
        'stroke-linejoin': 'round',
      },
      one,
    );
    shapes.set(r.index, one);
    appear(c, one, 300 + r.index * 40, 500);
  }
  const blocks = behind(cam, [...nodes.values()]);
  const boxes = new Map<string, SVGGElement>();
  for (const n of blocks) {
    const one = svgEl('g', { 'data-series': n.name }, g);
    paint(cam, prism(rect(n.x0, n.y0, n.x1, n.y1), 0, BLOCK), n.color, one);
    boxes.set(n.name, one);
    const [bx, by] = cam.at((n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2, 0);
    grow(c, one, bx, by, 'Y', n.stage * 80, 500);
  }
  if (!small) {
    // names beside the blocks: on the outer side of the first column, after the block elsewhere
    const labels = svgEl('g', { 'data-part': 'labels' }, c.svg);
    for (const n of nodes.values()) {
      const first = n.stage === 0;
      const [px, py] = cam.at(first ? n.x0 : n.x1, (n.y0 + n.y1) / 2, BLOCK);
      const [qx] = cam.at(first ? n.x1 : n.x0, (n.y0 + n.y1) / 2, BLOCK);
      const right = px >= qx;
      const t = text(c, px + (right ? 6 : -6), py + 4, fit(n.name, 110, 11, F), labels, {
        anchor: right ? 'start' : 'end',
        size: 11,
        weight: 600,
      });
      t.setAttribute('stroke', c.theme.surface);
      t.setAttribute('stroke-width', '3');
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke-linejoin', 'round');
      t.setAttribute('pointer-events', 'none');
    }
  }
  // blocks first, stage by stage, then the flows
  const total = columns[0].reduce((t, n) => t + n.value, 0);
  [...nodes.values()]
    .sort((p, q) => p.stage - q.stage)
    .forEach((n, index) => {
      const [tx, ty] = cam.at((n.x0 + n.x1) / 2, (n.y0 + n.y1) / 2, BLOCK);
      mark(c, boxes.get(n.name)!, {
        label: n.name,
        value: n.value,
        index,
        color: n.color,
        title: n.name,
        rows: [
          { color: n.color, name: '', value: c.fmt(n.value) },
          { name: '', value: percent(c, n.value, total) },
        ],
        x: tx,
        y: ty,
      });
    });
  ribbons.forEach((r, index) => {
    const mid = Math.round(STEPS / 2) / STEPS;
    const y = r.a + (r.b - r.a) * smooth(mid) - r.w / 2;
    const [tx, ty] = cam.at(r.from.x1 + (r.to.x0 - r.from.x1) * mid, y, BAND);
    const title = `${r.l.source} → ${r.l.target}`;
    mark(
      c,
      shapes.get(r.index)!,
      {
        series: r.l.source,
        label: title,
        value: r.l.value,
        index,
        color: r.from.color,
        item: r.l,
        title,
        rows: [
          { color: r.from.color, name: '', value: c.fmt(r.l.value) },
          { name: '', value: `${percent(c, r.l.value, r.from.value)} of ${r.l.source}` },
        ],
        x: tx,
        y: ty,
      },
      1,
    );
  });
}

export const flow3d: ChartDefinition<Flow3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 10, 89);
  },
  describe: (s) => `3D flow, ${(s.links ?? []).length} flows`,
  table: (s) => [['Source', 'Target', 'Value'], ...(s.links ?? []).map((l) => [l.source, l.target, l.value])],
};
