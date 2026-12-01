import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { layeredLayout } from '../../core/layered.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { SwimlaneSpec } from '../../specs/diagram.ts';
import { appear, arrow, centred, grow, series, tips } from '../shared.ts';
import { shapePath } from './shapes.ts';
import { scaled } from './scaled.ts';

function draw(c0: Ctx, s: SwimlaneSpec): void {
  const lanes = [...new Set([...s.lanes, ...s.steps.map((x) => x.lane)])];
  const steps = s.steps.filter((x, i, all) => all.findIndex((y) => y.id === x.id) === i);
  if (!lanes.length) return;
  const l = layeredLayout(
    steps.map((x) => x.id),
    s.links,
  );
  // A column per layer; two steps of a lane in the same column: the second moves right, and what follows it.
  const col = new Map<string, number>();
  const taken = new Set<string>();
  const laneOf = new Map(steps.map((x) => [x.id, lanes.indexOf(x.lane)]));
  l.layers.forEach((ids, k) =>
    [...ids]
      .sort((a, b) => (laneOf.get(a) ?? 0) - (laneOf.get(b) ?? 0))
      .forEach((id) => {
        let at = k;
        for (const e of s.links)
          if (e.to === id && (l.nodes.get(e.from)?.layer ?? k) < k) at = Math.max(at, (col.get(e.from) ?? 0) + 1);
        while (taken.has(`${laneOf.get(id)}:${at}`)) at++;
        taken.add(`${laneOf.get(id)}:${at}`);
        col.set(id, at);
      }),
  );
  const cols = Math.max(1, ...[...col.values()].map((v) => v + 1));
  const F = c0.theme.font;
  const head = Math.min(120, 30 + Math.max(0, ...lanes.map((x) => textWidth(x, 12, F))));
  const c = scaled(c0, head + cols * 80, lanes.length * 50);
  const band = c.h / lanes.length;
  const step = (c.w - head) / cols;
  const w = Math.min(150, step * 0.76);
  const h = Math.min(48, band * 0.62);
  const at = (id: string): [number, number] => [
    head + ((col.get(id) ?? 0) + 0.5) * step,
    ((laneOf.get(id) ?? 0) + 0.5) * band,
  ];
  const back = svgEl('g', { 'data-part': 'lanes' }, c.svg);
  lanes.forEach((name, i) => {
    const color = c.color(name, undefined, i);
    const e = svgEl('g', { 'data-lane': name }, back);
    svgEl('rect', { x: 0, y: i * band, width: c.w, height: band, fill: color, 'fill-opacity': i % 2 ? 0.04 : 0.08 }, e);
    svgEl('rect', { x: 0, y: i * band, width: head - 8, height: band, fill: color, 'fill-opacity': 0.16 }, e);
    svgEl('rect', { x: 0, y: i * band, width: 4, height: band, fill: color }, e);
    if (i) svgEl('line', { x1: 0, x2: c.w, y1: i * band, y2: i * band, stroke: c.theme.grid }, e);
    centred(c, e, name, (head - 4) / 2, (i + 0.5) * band, head - 18, {
      size: 12,
      weight: 700,
      fill: c.theme.strong,
      lines: 2,
    });
    appear(c, e, i * 80);
  });
  const head2 = arrow(c, c.theme.muted);
  const links = svgEl('g', { 'data-part': 'links' }, c.svg);
  const half = (id: string): [number, number] => {
    const shape = steps.find((x) => x.id === id)?.shape;
    return shape === 'diamond' ? [w * 0.61, h * 0.61] : [w / 2, h / 2];
  };
  s.links.forEach((e, i) => {
    if (!col.has(e.from) || !col.has(e.to) || e.from === e.to) return;
    const [x0, y0] = at(e.from);
    const [x1, y1] = at(e.to);
    const [hw0, hh0] = half(e.from);
    const [hw1, hh1] = half(e.to);
    let d: string;
    let mid: [number, number];
    const lane = laneOf.get(e.from);
    const free = ![...col].some(([id, k]) => laneOf.get(id) === lane && k > col.get(e.from)! && k < col.get(e.to)!);
    if (y0 === y1 && x1 > x0 && free) {
      d = `M${x0 + hw0} ${y0}H${x1 - hw1}`;
      mid = [(x0 + x1) / 2, y0 - 6];
    } else if (x1 > x0 && y0 !== y1) {
      // Out of the side, across the lanes, into the side.
      const m = x1 - hw1 - Math.min(18, (x1 - hw1 - x0 - hw0) / 2);
      d = `M${x0 + hw0} ${y0}H${m}V${y1}H${x1 - hw1}`;
      mid = [m, (y0 + y1) / 2];
    } else {
      // Back: under or above the boxes.
      const dy = y1 >= y0 ? 1 : -1;
      const out = y0 === y1 ? y0 + hh0 + band * 0.16 : y0 + dy * hh0;
      d =
        y0 === y1
          ? `M${x0} ${y0 + hh0}V${out}H${x1}V${y1 + hh1}`
          : `M${x0} ${out}V${y1}H${x1 + (x1 < x0 ? hw1 : -hw1)}`;
      mid = [(x0 + x1) / 2, y0 === y1 ? out : (y0 + y1) / 2];
    }
    const line = svgEl(
      'path',
      { d, fill: 'none', stroke: c.theme.muted, 'stroke-width': 1.4, 'marker-end': head2, 'stroke-linejoin': 'round' },
      links,
    );
    appear(c, line, 300 + i * 60);
    if (e.label) {
      const t = text(c, mid[0], mid[1] + 4, fit(e.label, step * 0.6, 11, F), links, {
        anchor: 'middle',
        size: 11,
        fill: c.theme.strong,
      });
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke', c.theme.surface);
      t.setAttribute('stroke-width', '4');
    }
  });
  const g = series(c);
  steps.forEach((x) => {
    if (!col.has(x.id)) return;
    const [cx, cy] = at(x.id);
    const lane = laneOf.get(x.id) ?? 0;
    const color = c.color(lanes[lane], x.color, lane);
    const e = svgEl('g', { 'data-series': x.id }, g);
    const shape = x.shape ?? 'box';
    const k = shape === 'diamond' ? 1.22 : 1;
    svgEl(
      'path',
      { d: shapePath(shape, cx, cy, w * k, h * k), fill: c.theme.surface, stroke: color, 'stroke-width': 1.6 },
      e,
    );
    svgEl('path', { d: shapePath(shape, cx, cy, w * k, h * k), fill: color, 'fill-opacity': 0.12 }, e);
    centred(c, e, x.label, cx, cy, w * (shape === 'diamond' ? 0.7 : 0.88), {
      size: 11,
      fill: c.theme.strong,
      lines: h > 34 ? 2 : 1,
    });
    grow(c, e, cx, cy, '', (col.get(x.id) ?? 0) * 140, 400);
    tips(c, e, x.label, [{ color, name: '', value: lanes[lane] }]);
  });
}

export const swimlane: ChartDefinition<SwimlaneSpec> = {
  draw,
  describe: (s) =>
    s.lanes
      .map(
        (l) =>
          `${l}: ${s.steps
            .filter((x) => x.lane === l)
            .map((x) => x.label)
            .join(', ')}`,
      )
      .join('; '),
  table: (s) => [
    ['Lane', 'Step', 'Next'],
    ...s.steps.map((x) => [
      x.lane,
      x.label,
      s.links
        .filter((e) => e.from === x.id)
        .map((e) => s.steps.find((y) => y.id === e.to)?.label ?? e.to)
        .join(', '),
    ]),
  ],
};
