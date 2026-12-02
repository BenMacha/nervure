import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Timeline3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import { camera, mark, nothing, outline, paint, prism, rect, shade, turnable, viewOf, type Vec } from './space.ts';

const view = (c: Ctx, s: Timeline3DSpec) => viewOf(c, s, 14, 34, 5, 89);
const ROAD = 0.8;
const BEND = 0.7;
const POST = 0.75;

type Event = Timeline3DSpec['events'][number];
/** A time in ms, or null: a year alone is the first of January of that year. */
function timeOf(d: Event['date']): number | null {
  if (d instanceof Date) return Number.isFinite(d.getTime()) ? d.getTime() : null;
  if (typeof d === 'number') return Number.isFinite(d) ? (Math.abs(d) < 10000 ? Date.UTC(d, 0, 1) : d) : null;
  if (typeof d === 'string' && d.trim()) {
    const year = /^\s*-?\d{1,4}\s*$/.test(d) ? Date.UTC(Number(d), 0, 1) : Date.parse(d);
    return Number.isFinite(year) ? year : null;
  }
  return null;
}
const dateText = (c: Ctx, d: Event['date']): string =>
  d instanceof Date
    ? Number.isFinite(d.getTime())
      ? d.toLocaleDateString(c.locale, { year: 'numeric', month: 'short', day: 'numeric' })
      : ''
    : d == null
      ? ''
      : String(d);

function draw(c: Ctx, s: Timeline3DSpec): void {
  const events = (s.events ?? []).filter((e) => e?.label != null).map((e, i) => ({ ...e, i, t: timeOf(e.date) }));
  const n = events.length;
  if (!n) {
    nothing(c);
    return;
  }
  const dated = events.every((e) => e.t !== null);
  const sorted = dated ? [...events].sort((p, q) => p.t! - q.t!) : events;
  const L = Math.max(4, n * 1.1);
  const [t0, t1] = dated ? [sorted[0].t!, sorted[n - 1].t!] : [0, 0];
  const along = (e: (typeof events)[number], k: number) =>
    0.5 + (L - 1) * (dated && t1 > t0 ? (e.t! - t0) / (t1 - t0) : n > 1 ? k / (n - 1) : 0.5);
  // the road bends a little as it goes away
  const mid = (y: number) => BEND * Math.sin((y / L) * Math.PI * 1.5);
  const small = c.w < 150 || c.h < 90;
  const F = c.theme.font;
  const room = small ? 4 : Math.min(150, c.w * 0.24);
  const v = view(c, s);
  const side = ROAD / 2 + 0.35;
  const cam = camera(
    v,
    [-BEND - side, BEND + side, 0, L, 0, POST],
    {
      x: room,
      y: small ? 4 : s.rotate ? 34 : 24,
      w: Math.max(1, c.w - 2 * room),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 46 : 34)),
    },
    !!s.rotate,
  );
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const road = s.color ?? shade(c.theme.muted, 0.25);
  // the road, piece by piece, and its middle line
  const STEPS = 48;
  const edge = (k: number, at: number): Vec => {
    const y = (k / STEPS) * L;
    return [mid(y) + at, y, 0];
  };
  const strip = Array.from({ length: STEPS + 1 }, (_, k) => edge(k, -ROAD / 2));
  const other = Array.from({ length: STEPS + 1 }, (_, k) => edge(k, ROAD / 2)).reverse();
  const ground = svgEl('g', { 'data-part': 'road' }, g);
  svgEl(
    'path',
    {
      d: outline([...strip, ...other].map((p) => cam.at(...p))),
      fill: road,
      stroke: shade(road, -0.2),
      'stroke-width': 1,
    },
    ground,
  );
  svgEl(
    'path',
    {
      d: `M${Array.from({ length: STEPS + 1 }, (_, k) =>
        cam
          .at(...edge(k, 0))
          .map((u) => u.toFixed(1))
          .join(' '),
      ).join('L')}`,
      fill: 'none',
      stroke: c.theme.surface,
      'stroke-width': small ? 1 : 2,
      'stroke-dasharray': small ? '3 3' : '8 7',
    },
    ground,
  );
  const posts = sorted.map((e, k) => {
    const y = along(e, k);
    const x = mid(y) + (k % 2 ? side : -side);
    return { e, k, x, y, color: c.color(e.label, e.color, e.i) };
  });
  const shapes = new Map<number, SVGGElement>();
  // from the farthest: a near post and its card cover a far one
  for (const p of [...posts].sort((a, b) => cam.depth(a.x, a.y, 0) - cam.depth(b.x, b.y, 0))) {
    const one = svgEl('g', { 'data-series': p.e.label }, g);
    const [fx, fy] = cam.at(mid(p.y), p.y, 0);
    const [px, py] = cam.at(p.x, p.y, 0);
    svgEl(
      'path',
      {
        d: `M${fx.toFixed(1)} ${fy.toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`,
        stroke: p.color,
        'stroke-width': 1.5,
        'stroke-dasharray': '2 2',
      },
      one,
    );
    paint(cam, prism(rect(p.x - 0.03, p.y - 0.03, p.x + 0.03, p.y + 0.03), 0, POST), shade(c.theme.muted, -0.1), one);
    paint(cam, prism(rect(p.x - 0.12, p.y - 0.12, p.x + 0.12, p.y + 0.12), POST - 0.08, POST + 0.12), p.color, one);
    shapes.set(p.e.i, one);
    appear(c, one, 150 + p.k * 90, 350);
    if (small) continue;
    // a card beside the top of the post, on the outer side of the road
    const [tx, ty] = cam.at(p.x, p.y, POST + 0.02);
    const right = tx >= fx;
    const date = c.w >= 400 ? dateText(c, p.e.date) : '';
    const max = room + Math.min(60, c.w * 0.08) - 12;
    const title = fit(p.e.label, max, 11, F);
    const note = date ? fit(date, max, 10, F) : '';
    const wide = Math.max(textWidth(title, 11, F), note ? textWidth(note, 10, F) : 0) + 12;
    const high = note ? 32 : 20;
    const x0 = right ? tx + 10 : tx - 10 - wide;
    const y0 = ty - high / 2;
    svgEl(
      'path',
      {
        d: `M${tx.toFixed(1)} ${ty.toFixed(1)}L${(right ? x0 : x0 + wide).toFixed(1)} ${ty.toFixed(1)}`,
        stroke: p.color,
        'stroke-width': 1,
      },
      one,
    );
    svgEl(
      'rect',
      { x: x0, y: y0, width: wide, height: high, rx: 4, fill: c.theme.surface, stroke: p.color, 'stroke-width': 1 },
      one,
    );
    if (note) text(c, x0 + 6, y0 + 13, note, one, { size: 10, fill: c.theme.muted });
    text(c, x0 + 6, y0 + (note ? 26 : 14), title, one, { size: 11, weight: 600 });
  }
  posts.forEach((p, index) => {
    const [tx, ty] = cam.at(p.x, p.y, POST + 0.12);
    const date = dateText(c, p.e.date);
    const rows = [
      ...(date ? [{ color: p.color, name: '', value: date }] : []),
      ...(p.e.text ? [{ name: '', value: p.e.text }] : []),
    ];
    mark(c, shapes.get(p.e.i)!, {
      label: p.e.label,
      index,
      color: p.color,
      item: p.e,
      title: p.e.label,
      rows,
      x: tx,
      y: ty,
    });
  });
}

export const timeline3d: ChartDefinition<Timeline3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 5, 89);
  },
  describe: (s) => `3D timeline, ${(s.events ?? []).length} events`,
  table: (s) => [
    ['Date', 'Event', 'Text'],
    ...(s.events ?? []).map((e) => [
      e.date instanceof Date ? e.date.toISOString().slice(0, 10) : (e.date ?? null),
      e.label,
      e.text ?? null,
    ]),
  ],
};
