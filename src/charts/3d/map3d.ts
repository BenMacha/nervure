import { clickable, isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { extent, featuresOf } from '../../geo/features.ts';
import type { Map3DSpec } from '../../specs/3d.ts';
import type { GeoFeature, Position } from '../../specs/map.ts';
import { appear } from '../shared.ts';
import { camera, mark, outline, ramp, shade, turnable, viewOf, type Vec } from './space.ts';

const FLOOR = 0.012;

/** Polygons of a feature: their outline first, then their holes. */
function polygons(f: GeoFeature): Position[][][] {
  const g = f.geometry;
  if (g?.type === 'Polygon') return [g.coordinates as Position[][]];
  if (g?.type === 'MultiPolygon') return g.coordinates as Position[][][];
  return [];
}
/** Twice the signed area of a ring: positive when it turns anticlockwise. */
const area = (ring: [number, number][]): number =>
  ring.reduce((t, [x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return t + x * v - u * y;
  }, 0);

/** The places of the map, with what identifies and names each one. */
function placesOf(s: Map3DSpec) {
  let features: GeoFeature[] = [];
  try {
    features = featuresOf(s.geo, s.object);
  } catch {
    features = [];
  }
  // properties hold anything: only text and numbers name a place
  const label = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');
  const keyOf = (f: GeoFeature): string => label(s.key ? f.properties?.[s.key] : f.id);
  const nameOf = (f: GeoFeature): string => label(f.properties?.[s.nameKey ?? 'name']) || keyOf(f);
  return { features, keyOf, nameOf };
}

function draw(c: Ctx, s: Map3DSpec): void {
  const { features, keyOf, nameOf } = placesOf(s);
  const values = features.map((f) => s.values?.[keyOf(f)]).filter(isNum);
  if (!features.length) {
    text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  const [w, south, e, north] = extent(features);
  const lat0 = ((south + north) / 2) * (Math.PI / 180);
  const k = Math.cos(lat0);
  const span = Math.max(1e-9, (e - w) * k, north - south);
  // longitude and latitude to the floor: east along x, north away from the eye
  const X = (lon: number) => (((lon - w) * k) / span) * 2;
  const Y = (lat: number) => ((lat - south) / span) * 2;
  const [W, D] = [X(e), Y(north)];
  const most = Math.max(0, ...values);
  const tall = Math.max(W, D) * Math.max(0.02, Math.min(1, s.height ?? 0.12));
  const heightOf = (v: number | null | undefined) =>
    isNum(v) && most > 0 ? FLOOR + (Math.max(0, v) / most) * tall : FLOOR;
  const p = c.theme.palette[0] ?? '#30466b';
  const colors = Array.isArray(s.color) ? s.color : [shade(s.color ?? p, 0.78), s.color ?? p];
  const lo = Math.min(...values, 0);
  const colorOf = (v: number | null | undefined) =>
    isNum(v) ? ramp(colors, (v - lo) / (most - lo || 1)) : c.theme.grid;
  const v = viewOf(c, s, 20, 42, 10, 89);
  const small = c.w < 150 || c.h < 90;
  const cam = camera(
    v,
    [0, W, 0, D, 0, tall + FLOOR],
    {
      x: 6,
      y: small ? 4 : s.rotate ? 32 : 8,
      w: Math.max(1, c.w - 12),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 40 : 16)),
    },
    !!s.rotate,
  );
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const places = features.map((f, index) => {
    const id = keyOf(f);
    const value = s.values?.[id];
    const rings = polygons(f).map((poly) =>
      poly.map((ring) => ring.map(([lon, lat]): [number, number] => [X(lon), Y(lat)])),
    );
    const pts = rings.flat(2);
    const [mx, my] = pts.length
      ? pts.reduce(([a, b], [x, y]) => [a + x / pts.length, b + y / pts.length], [0, 0])
      : [0, 0];
    const h = heightOf(value);
    return { f, id, value, rings, h, index, mx, my, d: cam.depth(mx, my, 0) };
  });
  // far places first; in each, its walls from the farthest, then its top
  const shapes = new Map<string, SVGElement>();
  for (const pl of places.sort((a, b) => a.d - b.d)) {
    if (!pl.rings.length) continue;
    const color = colorOf(pl.value);
    const one = svgEl('g', { 'data-series': nameOf(pl.f), 'data-id': pl.id }, g);
    const walls: { pts: Vec[]; n: Vec; d: number }[] = [];
    for (const poly of pl.rings)
      poly.forEach((ring, r) => {
        const turn = Math.sign(area(ring)) || 1;
        // the outline faces out of the place, a hole faces into it
        const side = r === 0 ? turn : -turn;
        ring.forEach(([x0, y0], i) => {
          const [x1, y1] = ring[(i + 1) % ring.length];
          const len = Math.hypot(x1 - x0, y1 - y0);
          if (len < 1e-9) return;
          const n: Vec = [(side * (y1 - y0)) / len, (-side * (x1 - x0)) / len, 0];
          if (!cam.facing(n)) return;
          const pts: Vec[] = [
            [x0, y0, 0],
            [x1, y1, 0],
            [x1, y1, pl.h],
            [x0, y0, pl.h],
          ];
          walls.push({ pts, n, d: cam.depth((x0 + x1) / 2, (y0 + y1) / 2, 0) });
        });
      });
    for (const wall of walls.sort((a, b) => a.d - b.d)) {
      const fill = shade(color, cam.tone(wall.n));
      svgEl('path', { d: outline(wall.pts.map((q) => cam.at(...q))), fill, stroke: fill, 'stroke-width': 0.5 }, one);
    }
    svgEl(
      'path',
      {
        d: pl.rings
          .map((poly) => poly.map((ring) => outline(ring.map(([x, y]) => cam.at(x, y, pl.h)))).join(''))
          .join(''),
        fill: shade(color, cam.tone([0, 0, 1])),
        'fill-rule': 'evenodd',
        stroke: c.theme.halo,
        'stroke-width': 0.6,
        'stroke-linejoin': 'round',
      },
      one,
    );
    shapes.set(pl.id, one);
  }
  // places read in the order of the file
  for (const pl of [...places].sort((a, b) => a.index - b.index)) {
    const one = shapes.get(pl.id);
    if (!one) continue;
    const name = nameOf(pl.f);
    const [tx, ty] = cam.at(pl.mx, pl.my, pl.h);
    const rows = [{ color: colorOf(pl.value), name: '', value: isNum(pl.value) ? c.fmt(pl.value) : '–' }];
    mark(c, one, {
      label: name,
      value: isNum(pl.value) ? pl.value : undefined,
      index: pl.index,
      color: colorOf(pl.value),
      item: pl.f,
      title: name,
      rows,
      x: tx,
      y: ty,
    });
    if (s.onFeatureClick) clickable(one, name, () => s.onFeatureClick!(pl.id));
  }
  appear(c, g, 0, 700);
}

export const map3d: ChartDefinition<Map3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 20, 42, 10, 89), 10, 89);
  },
  describe: (s) => `3D map, ${Object.keys(s.values ?? {}).length} places with a value`,
  table: (s) => {
    const { features, keyOf, nameOf } = placesOf(s);
    return [['', 'Value'], ...features.map((f) => [nameOf(f), s.values?.[keyOf(f)] ?? null])];
  },
};
