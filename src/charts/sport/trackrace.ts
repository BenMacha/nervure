import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { TrackRaceSpec } from '../../specs/sport.ts';
import { series, tips } from '../shared.ts';
import { box, clamp, clock, MEDAL } from './kit.ts';

const S = 84.39;
const LANE = 1.22;
const R1 = (400 - 2 * S) / (2 * Math.PI);
/** Lanes are drawn wider than they are, so that runners can be seen. */
const WIDE = 3;
/** Radius of the running line of a lane, in metres; lane 1 measures 400 m. */
export const radiusOf = (lane: number): number => R1 + (lane - 1) * LANE;
export const laneLength = (lane: number): number => 2 * S + 2 * Math.PI * radiusOf(lane);
/** Where a lane starts so that it ends on the finish line after `distance`: metres after the finish. */
export const startOf = (lane: number, distance: number): number => {
  const L = laneLength(lane);
  return (((L - distance) % L) + L) % L;
};
/** A point `s` metres after the finish line on a lane of radius `r`, the track running anticlockwise. */
export function along(r: number, s: number): [number, number] {
  const L = 2 * S + 2 * Math.PI * r;
  let t = ((s % L) + L) % L;
  const arc = Math.PI * r;
  if (t < arc) return [S / 2 + r * Math.cos(Math.PI / 2 - t / r), r * Math.sin(Math.PI / 2 - t / r)];
  t -= arc;
  if (t < S) return [S / 2 - t, -r];
  t -= S;
  if (t < arc) return [-S / 2 + r * Math.cos(-Math.PI / 2 - t / r), r * Math.sin(-Math.PI / 2 - t / r)];
  return [-S / 2 + t - arc, r];
}
const placed = (s: TrackRaceSpec) =>
  [...s.runners].filter((d) => Number.isFinite(d.lane)).sort((a, b) => (a.time ?? Infinity) - (b.time ?? Infinity));

function draw(c: Ctx, s: TrackRaceSpec): void {
  const F = c.theme.font;
  const lanes = Math.round(
    clamp(s.lanes ?? Math.max(8, ...s.runners.map((d) => d.lane).filter(Number.isFinite)), 1, 12),
  );
  const D = s.distance ?? 400;
  const rin = R1 - LANE / 2;
  const ro = rin + lanes * LANE * WIDE;
  const b = box(c.w - 4, c.h - 4, (S + 2 * ro + 4) / (2 * ro + 4), 2, 2);
  const k = b.w / (S + 2 * ro + 4);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const P = ([x, y]: [number, number]): [number, number] => [cx + x * k, cy + y * k];
  const stadium = (r: number) =>
    `M${cx - (S / 2) * k} ${cy - r * k}H${cx + (S / 2) * k}A${r * k} ${r * k} 0 0 1 ${cx + (S / 2) * k} ${cy + r * k}H${cx - (S / 2) * k}A${r * k} ${r * k} 0 0 1 ${cx - (S / 2) * k} ${cy - r * k}Z`;
  const ground = svgEl('g', { 'data-part': 'ground' }, c.svg);
  svgEl('path', { d: stadium(ro), fill: '#c0583b' }, ground);
  svgEl('path', { d: stadium(rin), fill: '#3f9a5d' }, ground);
  for (let j = 0; j <= lanes; j++)
    svgEl(
      'path',
      {
        d: stadium(rin + j * LANE * WIDE),
        fill: 'none',
        stroke: '#ffffff',
        'stroke-opacity': 0.75,
        'stroke-width': Math.max(0.6, k * 0.08),
      },
      ground,
    );
  const [fx, fy0] = P([S / 2, rin]);
  svgEl(
    'path',
    { d: `M${fx} ${fy0}V${P([S / 2, ro])[1]}`, stroke: '#ffffff', 'stroke-width': Math.max(2, k * 0.5) },
    ground,
  );
  const g = series(c);
  const order = placed(s);
  const timed = order.filter((d) => d.time !== undefined && Number.isFinite(d.time));
  const best = timed[0]?.time ?? 1;
  const r = Math.max(3, Math.min(10, LANE * WIDE * k * 0.4));
  s.runners.forEach((d, i) => {
    if (!Number.isFinite(d.lane)) return;
    const lane = clamp(Math.round(d.lane), 1, lanes);
    const radius = rin + (lane - 0.5) * LANE * WIDE;
    // Metres on the real lane, placed on the drawn one at the same share of the lap.
    const scale = (2 * S + 2 * Math.PI * radius) / laneLength(lane);
    const s0 = startOf(lane, D);
    const color = c.color(d.name, d.color, i);
    const at = (m: number) => P(along(radius, m * scale));
    const near = (m: number) => {
      const [x1, y1] = along(radius, m * scale);
      const [x2, y2] = along(radius, m * scale + 0.5);
      const n = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [nx, ny] = [-(y2 - y1) / n, (x2 - x1) / n];
      return `M${P([x1 + nx * LANE * WIDE * 0.5, y1 + ny * LANE * WIDE * 0.5]).join(' ')}L${P([x1 - nx * LANE * WIDE * 0.5, y1 - ny * LANE * WIDE * 0.5]).join(' ')}`;
    };
    svgEl('path', { d: near(s0), stroke: color, 'stroke-width': Math.max(1.5, k * 0.35) }, ground);
    const [ex, ey] = at(D + s0 - 0.6);
    const e = svgEl('g', { 'data-series': d.name }, g);
    const runner = svgEl('g', {}, e);
    svgEl('circle', { cx: ex, cy: ey, r, fill: color, stroke: '#ffffff', 'stroke-width': 1.2 }, runner);
    if (r > 6)
      text(c, ex, ey + r * 0.36, String(lane), runner, { anchor: 'middle', size: r, weight: 700, fill: '#ffffff' });
    const p = timed.indexOf(d);
    if (c.anim) {
      const steps = 40;
      c.animate(
        runner,
        Array.from({ length: steps + 1 }, (_, j) => {
          const [x, y] = at(s0 + (D * j) / steps - 0.6 * (j / steps));
          return { transform: `translate(${x - ex}px, ${y - ey}px)` };
        }),
        Math.min(7000, 3000 * ((d.time ?? best * 1.05) / best)),
        200,
        'linear',
      );
    }
    tips(c, e, d.name, [
      {
        color,
        name: `lane ${lane}${p >= 0 ? `, place ${p + 1}` : ''}`,
        value: d.time !== undefined ? clock(d.time, 2) : '',
      },
      ...(d.detail ? [{ name: d.detail }] : []),
    ]);
  });
  // The results, in the infield.
  const h = 2 * rin * k * 0.78;
  const n = order.length;
  const line = Math.min(18, h / Math.max(1, n));
  if (line < 8) return;
  const size = Math.min(12, line * 0.78);
  const w = Math.min(S * k + rin * k, 220);
  const left = cx - w / 2;
  const list = svgEl('g', { 'data-part': 'results' }, g);
  order.forEach((d, i) => {
    const y = cy - (n * line) / 2 + (i + 0.5) * line + size * 0.36;
    const p = timed.indexOf(d);
    if (p >= 0 && p < 3)
      svgEl('circle', { cx: left + size * 0.4, cy: y - size * 0.36, r: size * 0.65, fill: MEDAL[p] }, list);
    text(c, left + size * 0.4, y, p >= 0 ? String(p + 1) : '–', list, {
      anchor: 'middle',
      size: size * 0.9,
      weight: 800,
      fill: '#ffffff',
    });
    text(c, left + size * 1.5, y, fit(d.name, w - size * 6, size, F), list, { size, fill: '#ffffff', weight: 600 });
    if (d.time !== undefined) text(c, left + w, y, clock(d.time, 2), list, { anchor: 'end', size, fill: '#ffffff' });
  });
  if (c.anim) c.animate(list, [{ opacity: 0 }, { opacity: 1 }], 500, Math.min(7000, 3000 * 1) + 300);
}

export const trackrace: ChartDefinition<TrackRaceSpec> = {
  draw,
  describe: (s) =>
    `${s.distance ?? 400} m: ${placed(s)
      .map(
        (d, i) =>
          `${d.time !== undefined ? i + 1 : '–'} ${d.name}${d.time !== undefined ? ` ${clock(d.time, 2)}` : ''}`,
      )
      .join(', ')}`,
  table: (s) => [
    ['Place', 'Lane', 'Runner', 'Time'],
    ...placed(s).map((d, i): Cell[] => [d.time !== undefined ? i + 1 : null, d.lane, d.name, d.time ?? null]),
  ],
};
