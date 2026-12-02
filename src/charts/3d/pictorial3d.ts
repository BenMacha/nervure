import { legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Pictorial3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import {
  camera,
  circle,
  clamp,
  mark,
  middle,
  normalOf,
  nothing,
  paint,
  prism,
  rect,
  roomy,
  shade,
  turnable,
  viewOf,
  type Face,
  type Vec,
} from './space.ts';

const view = (c: Ctx, s: Pictorial3DSpec) => viewOf(c, s, 30, 38, 10, 89);
const LANE_GAP = 0.7;

/** Value of one icon: 1, 2 or 5 times a power of ten, so that the longest lane has at most `most` icons. */
export function unitFor(largest: number, most = 40): number {
  if (!(largest > 0)) return 1;
  const raw = largest / most;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((k) => k * p).find((u) => u >= raw) ?? 10 * p;
}

/** Faces of a solid whose normals look out of `centre`. */
function solid(list: Vec[][], centre: Vec): Face[] {
  return list.map((pts) => {
    let n = normalOf(pts);
    const m = middle(pts);
    if (n[0] * (m[0] - centre[0]) + n[1] * (m[1] - centre[1]) + n[2] * (m[2] - centre[2]) < 0)
      n = [-n[0], -n[1], -n[2]];
    return { pts, n };
  });
}

/** The parts of an icon standing on the cell (x, y), `k` high (a share of the last icon), each with its colour. */
function icon(kind: string, x: number, y: number, k: number, color: string): [Face[], string][] {
  const z = (h: number) => h * k;
  if (kind === 'cylinder') return [[prism(circle(x, y, 0.33, 18), 0, z(0.7)), color]];
  if (kind === 'tree')
    return [
      [prism(circle(x, y, 0.07, 8), 0, z(0.3)), shade(color, -0.45)],
      [prism(circle(x, y, 0.32, 14), z(0.2), z(0.95), 0), color],
    ];
  if (kind === 'car')
    return [
      [prism(rect(x - 0.4, y - 0.22, x + 0.4, y + 0.22), z(0.04), z(0.3)), color],
      [prism(rect(x - 0.22, y - 0.18, x + 0.18, y + 0.18), z(0.3), z(0.52)), shade(color, 0.25)],
    ];
  if (kind === 'house') {
    const [x0, x1, y0, y1] = [x - 0.34, x + 0.34, y - 0.3, y + 0.3];
    const [w, r] = [z(0.42), z(0.78)];
    const roof = solid(
      [
        [
          [x0 - 0.04, y0 - 0.04, w],
          [x1 + 0.04, y0 - 0.04, w],
          [x1 + 0.04, y, r],
          [x0 - 0.04, y, r],
        ],
        [
          [x1 + 0.04, y1 + 0.04, w],
          [x0 - 0.04, y1 + 0.04, w],
          [x0 - 0.04, y, r],
          [x1 + 0.04, y, r],
        ],
        [
          [x0 - 0.04, y0 - 0.04, w],
          [x0 - 0.04, y, r],
          [x0 - 0.04, y1 + 0.04, w],
        ],
        [
          [x1 + 0.04, y1 + 0.04, w],
          [x1 + 0.04, y, r],
          [x1 + 0.04, y0 - 0.04, w],
        ],
      ],
      [x, y, w],
    );
    return [
      [prism(rect(x0, y0, x1, y1), 0, w), color],
      [roof, shade(color, -0.3)],
    ];
  }
  return [[prism(rect(x - 0.33, y - 0.33, x + 0.33, y + 0.33), 0, z(0.66)), color]];
}

function draw(c: Ctx, s: Pictorial3DSpec): void {
  const all = (s.data ?? [])
    .filter((d) => d && Number.isFinite(d.value) && d.value >= 0)
    .map((d, i) => ({ ...d, i, color: c.color(d.name, d.color, i) }));
  const data = all.filter((d) => !c.hidden.has(d.name));
  const bottom =
    s.legend !== false && roomy(c) && s.legend
      ? legend(
          c,
          all.map((d) => ({ name: d.name, color: d.color })),
          true,
        )
      : 0;
  const largest = Math.max(0, ...data.map((d) => d.value));
  if (!data.length || !(largest > 0)) {
    nothing(c);
    return;
  }
  // whole things are counted with whole icons
  const counted = data.every((d) => Number.isInteger(d.value));
  const unit = s.unit && s.unit > 0 ? s.unit : Math.max(counted ? 1 : 0, unitFor(largest));
  // never more than 400 icons in a lane: past that, the unit grows
  const per = Math.max(unit, largest / 400);
  const across = clamp(Math.round(s.perRow ?? 10), 1, 50);
  const lanes: { d: (typeof data)[number]; count: number; rows: number; y0: number }[] = [];
  let y = 0;
  // the first item is the farthest lane
  for (const d of [...data].reverse()) {
    const count = d.value / per;
    const rows = Math.max(1, Math.ceil(count / across - 1e-9));
    lanes.unshift({ d, count, rows, y0: y });
    y += rows + LANE_GAP;
  }
  const D = y - LANE_GAP;
  const small = c.w < 150 || c.h < 90;
  const F = c.theme.font;
  const said = (d: (typeof data)[number]) => `${d.name}  ${d.label ?? c.fmt(d.value)}`;
  const left = small ? 4 : Math.min(c.w * 0.32, 18 + Math.max(...data.map((d) => textWidth(said(d), 11, F))));
  const v = view(c, s);
  const top = small ? 4 : 24;
  const cam = camera(
    v,
    [0, across, 0, D, 0, 1],
    {
      x: left,
      y: s.rotate && !small ? 34 : top,
      w: Math.max(1, c.w - left - (small ? 4 : 10)),
      h: Math.max(1, c.h - bottom - (small ? 8 : s.rotate ? 44 : 34)),
    },
    !!s.rotate,
  );
  const kind = s.icon ?? 'cube';
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  // lanes on the floor, then every icon from the farthest
  for (const lane of lanes)
    paint(cam, prism(rect(-0.1, lane.y0 - 0.1, across + 0.1, lane.y0 + lane.rows + 0.1), -0.03, 0), c.theme.grid, g, {
      'fill-opacity': 0.6,
    });
  const cells: { lane: (typeof lanes)[number]; x: number; y: number; k: number; at: number }[] = [];
  for (const lane of lanes) {
    const whole = Math.floor(lane.count + 1e-9);
    const part = lane.count - whole;
    const n = whole + (part > 0.05 ? 1 : 0);
    for (let j = 0; j < n; j++) {
      // rows of a lane come towards the eye
      const row = Math.floor(j / across);
      cells.push({
        lane,
        x: (j % across) + 0.5,
        y: lane.y0 + lane.rows - row - 0.5,
        k: j < whole ? 1 : Math.max(0.15, part),
        at: j,
      });
    }
  }
  const groups = new Map<number, SVGGElement[]>();
  for (const cell of cells.sort((p, q) => cam.depth(p.x, p.y, 0) - cam.depth(q.x, q.y, 0))) {
    const one = svgEl('g', { 'data-series': cell.lane.d.name }, g);
    for (const [faces, color] of icon(kind, cell.x, cell.y, cell.k, cell.lane.d.color)) paint(cam, faces, color, one);
    appear(c, one, cell.at * 25 + cell.lane.d.i * 60, 250);
    const list = groups.get(cell.lane.d.i) ?? [];
    list.push(one);
    groups.set(cell.lane.d.i, list);
  }
  if (!small) {
    const labels = svgEl('g', { 'data-part': 'labels' }, c.svg);
    for (const lane of lanes) {
      const ym = lane.y0 + lane.rows / 2;
      const [sx, sy] = cam.at(0, ym, 0);
      const [ex] = cam.at(across, ym, 0);
      const flip = sx > ex;
      text(c, sx + (flip ? 10 : -10), sy + 4, fit(said(lane.d), left - 4, 11, F), labels, {
        anchor: flip ? 'start' : 'end',
        size: 11,
      });
    }
    const key = `1 icon = ${c.fmt(per)}`;
    text(c, 8, 16, fit(key, c.w - 50, 11, F), labels, { size: 11, fill: c.theme.muted });
  }
  for (const lane of [...lanes].sort((p, q) => p.d.i - q.d.i)) {
    const [one, ...also] = groups.get(lane.d.i) ?? [];
    const [tx, ty] = cam.at(Math.min(across, lane.count) / 2, lane.y0 + lane.rows / 2, 0.8);
    const icons = Math.round(lane.count * 10) / 10;
    const rows = [
      { color: lane.d.color, name: '', value: lane.d.label ?? c.fmt(lane.d.value) },
      { name: '', value: `${c.fmt(icons)} × ${c.fmt(per)}` },
    ];
    const target = one ?? svgEl('g', { 'data-series': lane.d.name }, g);
    mark(
      c,
      target,
      {
        label: lane.d.name,
        value: lane.d.value,
        index: lane.d.i,
        color: lane.d.color,
        item: lane.d,
        title: lane.d.name,
        rows,
        x: tx,
        y: ty,
      },
      0,
      also,
    );
  }
}

export const pictorial3d: ChartDefinition<Pictorial3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 10, 89);
  },
  describe: (s) => `3D pictorial chart, ${(s.data ?? []).length} items`,
  table: (s) => [['', 'Value'], ...(s.data ?? []).map((d) => [d.name, d.value])],
};
