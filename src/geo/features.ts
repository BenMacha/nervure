import type { FeatureCollection, GeoFeature, Position, Topology } from '../specs/map.ts';

interface TopoGeometry {
  type: string;
  id?: string | number;
  properties?: Record<string, unknown>;
  arcs?: unknown;
  coordinates?: Position | Position[];
  geometries?: TopoGeometry[];
}

/** GeoJSON features of a TopoJSON object. */
export function topoFeatures(t: Topology, object?: string): GeoFeature[] {
  const root = t.objects[object ?? Object.keys(t.objects)[0]] as TopoGeometry | undefined;
  if (!root) throw new Error(`nervure: no object "${object ?? ''}" in this TopoJSON`);
  const place = (p: Position): Position =>
    t.transform
      ? [p[0] * t.transform.scale[0] + t.transform.translate[0], p[1] * t.transform.scale[1] + t.transform.translate[1]]
      : p;
  const arcs = t.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map((p) => {
      if (!t.transform) return p;
      x += p[0];
      y += p[1];
      return place([x, y]);
    });
  });
  // Arcs share their ends: the first point of each one but the first is dropped. ~i is an arc read backwards.
  const line = (list: number[]): Position[] =>
    list.flatMap((i, k) => {
      const arc = i < 0 ? [...arcs[~i]].reverse() : arcs[i];
      return k ? arc.slice(1) : arc;
    });
  const deep = (v: unknown, level: number): unknown =>
    level === 0 ? line(v as number[]) : (v as unknown[]).map((x) => deep(x, level - 1));
  const levels: Record<string, number> = { LineString: 0, MultiLineString: 1, Polygon: 1, MultiPolygon: 2 };
  const convert = (g: TopoGeometry): GeoFeature => {
    const level = levels[g.type];
    const coordinates =
      level !== undefined
        ? deep(g.arcs, level)
        : g.type === 'Point'
          ? place(g.coordinates as Position)
          : (g.coordinates as Position[] | undefined)?.map(place);
    return {
      type: 'Feature',
      id: g.id,
      properties: g.properties ?? null,
      geometry: coordinates ? { type: g.type, coordinates } : null,
    };
  };
  return (root.geometries ?? [root]).map(convert);
}

export const featuresOf = (geo: FeatureCollection | Topology, object?: string): GeoFeature[] =>
  geo.type === 'Topology' ? topoFeatures(geo, object) : geo.features;

/** Every line of a feature; `closed` for the rings of a polygon. */
export function linesOf(f: GeoFeature): { points: Position[]; closed: boolean }[] {
  const g = f.geometry;
  if (!g) return [];
  const rings = (list: unknown, closed: boolean) => (list as Position[][]).map((points) => ({ points, closed }));
  if (g.type === 'Polygon') return rings(g.coordinates, true);
  if (g.type === 'MultiPolygon') return (g.coordinates as Position[][][]).flatMap((p) => rings(p, true));
  if (g.type === 'LineString') return rings([g.coordinates], false);
  if (g.type === 'MultiLineString') return rings(g.coordinates, false);
  return [];
}

export function extent(features: GeoFeature[]): [number, number, number, number] {
  const box: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const f of features)
    for (const l of linesOf(f))
      for (const [x, y] of l.points) {
        box[0] = Math.min(box[0], x);
        box[1] = Math.min(box[1], y);
        box[2] = Math.max(box[2], x);
        box[3] = Math.max(box[3], y);
      }
  return Number.isFinite(box[0]) ? box : [-180, -90, 180, 90];
}

const EARTH = 6371.0088;
/** Area of a place in square kilometres, on the sphere. */
export function areaOf(f: GeoFeature): number {
  const g = f.geometry;
  const polygons =
    g?.type === 'Polygon'
      ? [g.coordinates as Position[][]]
      : g?.type === 'MultiPolygon'
        ? (g.coordinates as Position[][][])
        : [];
  const ring = (points: Position[]): number => {
    let sum = 0;
    points.forEach(([lon, lat], i) => {
      const [next, nextLat] = points[(i + 1) % points.length];
      sum +=
        (((next - lon) * Math.PI) / 180) * (2 + Math.sin((lat * Math.PI) / 180) + Math.sin((nextLat * Math.PI) / 180));
    });
    return Math.abs((sum * EARTH * EARTH) / 2);
  };
  // The first ring is the outline, the others are its holes.
  return polygons.reduce((t, p) => t + p.reduce((a, r, i) => (i ? a - ring(r) : a + ring(r)), 0), 0);
}
/** Middle of the extent of a place. */
export function middleOf(f: GeoFeature): [number, number] {
  const [w, s, e, n] = extent([f]);
  return [(w + e) / 2, (s + n) / 2];
}
