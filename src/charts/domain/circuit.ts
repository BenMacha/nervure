import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { CircuitSpec } from '../../specs/domain.ts';
import { series, tips, row } from '../shared.ts';
import { avatar } from './avatar.ts';

const TRACKS = {
  oval: [
    [0.2, 0.2],
    [0.5, 0.12],
    [0.8, 0.2],
    [0.93, 0.5],
    [0.8, 0.8],
    [0.5, 0.88],
    [0.2, 0.8],
    [0.07, 0.5],
  ],
  city: [
    [0.12, 0.2],
    [0.42, 0.14],
    [0.5, 0.36],
    [0.68, 0.34],
    [0.72, 0.12],
    [0.92, 0.2],
    [0.88, 0.52],
    [0.7, 0.62],
    [0.82, 0.84],
    [0.5, 0.86],
    [0.42, 0.64],
    [0.24, 0.66],
    [0.16, 0.88],
    [0.06, 0.6],
  ],
  mountain: [
    [0.08, 0.82],
    [0.2, 0.5],
    [0.32, 0.66],
    [0.46, 0.2],
    [0.56, 0.46],
    [0.7, 0.12],
    [0.84, 0.44],
    [0.94, 0.3],
    [0.92, 0.78],
    [0.7, 0.86],
    [0.5, 0.74],
    [0.3, 0.9],
  ],
} as const;

/** Points along a closed smooth curve through the corners of a track. */
export function trackPoints(track: keyof typeof TRACKS, w: number, h: number, steps = 24): [number, number][] {
  const p = TRACKS[track];
  const n = p.length;
  const at = (i: number) => p[((i % n) + n) % n];
  return Array.from({ length: n * steps }, (_, k): [number, number] => {
    const i = Math.floor(k / steps);
    const t = (k % steps) / steps;
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const mix = (j: 0 | 1) =>
      0.5 *
      (2 * b[j] +
        (d[j] - a[j]) * t +
        (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t +
        (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t);
    return [mix(0) * w, mix(1) * h];
  });
}

function draw(c: Ctx, s: CircuitSpec): void {
  const side = c.w > 420 ? Math.min(190, c.w * 0.3) : 0;
  const W = c.w - side;
  const points = trackPoints(s.track ?? 'city', W, c.h);
  const d = `${linePath(points)}Z`;
  const wide = Math.max(8, Math.min(W, c.h) * 0.075);
  const g = series(c);
  svgEl(
    'path',
    {
      d,
      fill: 'none',
      stroke: c.theme.muted,
      'stroke-opacity': 0.35,
      'stroke-width': wide + 4,
      'stroke-linejoin': 'round',
    },
    g,
  );
  svgEl('path', { d, fill: 'none', stroke: '#3a3f45', 'stroke-width': wide, 'stroke-linejoin': 'round' }, g);
  svgEl(
    'path',
    { d, fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.55, 'stroke-width': 1.2, 'stroke-dasharray': '7 9' },
    g,
  );
  const [sx, sy] = points[0];
  svgEl(
    'rect',
    { x: sx - 2.5, y: sy - wide / 2 - 2, width: 5, height: wide + 4, fill: '#ffffff', stroke: '#111827' },
    g,
  );
  const order = [...s.runners].sort((a, b) => b.laps - a.laps);
  const r = Math.max(5, wide * 0.52);
  const total = s.total ?? Math.max(1, ...s.runners.map((x) => Math.ceil(x.laps)));
  [...order].reverse().forEach((runner) => {
    const rank = order.indexOf(runner);
    const i = s.runners.indexOf(runner);
    const color = c.color(runner.name, runner.color, i);
    const index = (laps: number) => Math.floor((((laps % 1) + 1) % 1) * points.length) % points.length;
    const last = points[index(runner.laps)];
    const e = avatar(c, g, last[0], last[1], r, {
      name: runner.name,
      image: runner.image,
      color,
      text: String(rank + 1),
    });
    if (c.anim) {
      const inner = svgEl('g', {}, g);
      inner.appendChild(e);
      const done = Math.min(1.2, runner.laps);
      const frames = Array.from({ length: 41 }, (_, k) => {
        const p = points[index(runner.laps - done * (1 - k / 40))];
        return { transform: `translate(${p[0] - last[0]}px, ${p[1] - last[1]}px)` };
      });
      c.animate(inner, frames, 2600, 0, 'cubic-bezier(.3,.1,.2,1)');
    }
    tips(c, e, runner.name, [row(c, color, '', runner.laps)]);
  });
  if (!side) return;
  const step = Math.min(30, (c.h - 26) / Math.max(1, order.length));
  text(c, W + 12, 16, `${c.fmt(Math.floor(Math.max(0, ...s.runners.map((x) => x.laps))))} / ${c.fmt(total)}`, g, {
    weight: 700,
    size: 14,
    fill: c.theme.strong,
  });
  order.forEach((runner, k) => {
    const color = c.color(runner.name, runner.color, s.runners.indexOf(runner));
    const y = 26 + (k + 0.6) * step;
    svgEl('rect', { x: W + 12, y: y - 8, width: 4, height: 11, rx: 2, fill: color }, g);
    text(c, W + 22, y + 1, fit(`${k + 1}  ${runner.name}`, side - 70, 12, c.theme.font), g);
    text(
      c,
      c.w - 2,
      y + 1,
      k ? `−${c.fmt(Math.round((order[0].laps - runner.laps) * 100) / 100)}` : c.fmt(runner.laps),
      g,
      { anchor: 'end', size: 11, fill: c.theme.muted },
    );
  });
}

export const circuit: ChartDefinition<CircuitSpec> = {
  draw,
  describe: (s) =>
    [...s.runners]
      .sort((a, b) => b.laps - a.laps)
      .map((r, i) => `${i + 1} ${r.name}`)
      .join(', '),
  table: (s) => [['Runner', 'Laps'], ...s.runners.map((r) => [r.name, r.laps])],
};
