import { isNum, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { HexbinMapSpec } from '../../specs/map.ts';
import { hexOf, hexPath } from '../distribution/hexbin.ts';
import { grow, series, tips } from '../shared.ts';
import { mapFrame } from './frame.ts';
import { drawScale, shade } from './map.ts';

// Maps
const valid = (s: HexbinMapSpec) => (s.points ?? []).filter((p) => isNum(p.lon) && isNum(p.lat));
const weight = (p: { value?: number }) => (p.value === undefined ? 1 : isNum(p.value) ? Math.max(0, p.value) : 0);

function draw(c: Ctx, s: HexbinMapSpec): void {
  const points = valid(s);
  const key = !!s.legend && points.length > 0;
  const m = mapFrame(c, s, key ? 34 : 0);
  const r = Math.max(4, s.radius ?? 10);
  const bins = new Map<string, { x: number; y: number; count: number; sum: number }>();
  for (const p of points) {
    const xy = m.at(p.lon, p.lat);
    if (!xy) continue;
    const [x, y] = hexOf(xy[0], xy[1], r);
    const id = `${x.toFixed(1)} ${y.toFixed(1)}`;
    const b = bins.get(id) ?? { x, y, count: 0, sum: 0 };
    b.count += 1;
    b.sum += weight(p);
    bins.set(id, b);
  }
  const list = [...bins.values()];
  const sums = list.map((b) => b.sum);
  const lo = Math.min(...sums, 0);
  const hi = Math.max(...sums, 0);
  const colors = Array.isArray(s.color) ? s.color : [c.color('hexbinmap', s.color, 0)];
  const g = series(c);
  m.clip.appendChild(g);
  const summed = points.some((p) => p.value !== undefined);
  list
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .forEach((b, i) => {
      const paint = shade(colors, hi > lo ? (b.sum - lo) / (hi - lo) : 1);
      const e = svgEl(
        'path',
        {
          d: hexPath(b.x, b.y, r - 0.5),
          fill: paint.fill,
          'fill-opacity': paint.opacity,
          stroke: c.theme.halo,
          'stroke-width': 0.5,
        },
        g,
      );
      grow(c, e, b.x, b.y, '', Math.min(700, i * 4), 400);
      tips(
        c,
        e,
        `${c.fmt(b.count)} ${b.count > 1 ? 'points' : 'point'}`,
        summed ? [{ color: paint.fill, name: '', value: c.fmt(b.sum) }] : [],
      );
    });
  if (key) drawScale(c, colors, lo, hi);
  m.zoom();
}

export const hexbinmap: ChartDefinition<HexbinMapSpec> = {
  draw,
  describe: (s) => {
    const p = valid(s);
    return `${p.length} points${p.some((d) => d.value !== undefined) ? `, ${p.reduce((t, d) => t + weight(d), 0)} in all` : ''}, gathered in hexagons`;
  },
  table: (s) => [['Longitude', 'Latitude', 'Value'], ...valid(s).map((p) => [p.lon, p.lat, p.value ?? null])],
};
