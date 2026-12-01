export type Projected = [number, number];
export interface Projection {
  /** `null` when the place is on the hidden side. */
  (lon: number, lat: number): Projected | null;
  /** Nearest visible place, for the edge of a globe. */
  edge?: (lon: number, lat: number) => Projected;
}
const RAD = Math.PI / 180;
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

export const equirectangular: Projection = (lon, lat) => [lon * RAD, -lat * RAD];
export const mercator: Projection = (lon, lat) => [
  lon * RAD,
  -Math.log(Math.tan(Math.PI / 4 + (clamp(lat, 84) * RAD) / 2)),
];

/** Natural Earth I, polynomial form (Patterson, Savric, Jenny, 2011). */
export const naturalEarth: Projection = (lon, lat) => {
  const p = lat * RAD;
  const p2 = p * p;
  const p4 = p2 * p2;
  return [
    lon * RAD * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
    -p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))),
  ];
};

/** Equal Earth (Savric, Patterson, Jenny, 2018): every country at its true size. */
export const equalEarth: Projection = (lon, lat) => {
  const t = Math.asin((Math.sqrt(3) / 2) * Math.sin(lat * RAD));
  const t2 = t * t;
  const t6 = t2 * t2 * t2;
  const [a, b, c, d] = [1.340264, -0.081106, 0.000893, 0.003796];
  const slope = a + 3 * b * t2 + t6 * (7 * c + 9 * d * t2);
  return [(lon * RAD * Math.cos(t)) / ((Math.sqrt(3) / 2) * slope), -t * (a + b * t2 + t6 * (c + d * t2))];
};

/** Gall-Peters: true sizes on a rectangle; shapes are stretched. */
export const gallPeters: Projection = (lon, lat) => [lon * RAD * Math.SQRT1_2, -Math.SQRT2 * Math.sin(lat * RAD)];

/** Lambert azimuthal equal-area: one place at its true size and nearly its true shape. */
export function azimuthalEqualArea([lon0, lat0]: [number, number]): Projection {
  const s = Math.sin(lat0 * RAD);
  const k = Math.cos(lat0 * RAD);
  return (lon, lat) => {
    const l = (lon - lon0) * RAD;
    const p = lat * RAD;
    const facing = 1 + s * Math.sin(p) + k * Math.cos(p) * Math.cos(l);
    if (facing < 1e-6) return null;
    const f = Math.sqrt(2 / facing);
    return [f * Math.cos(p) * Math.sin(l), -f * (k * Math.sin(p) - s * Math.cos(p) * Math.cos(l))];
  };
}

/** Lambert conformal conic; standard parallels and centre come from the extent of the map. */
export function conic([west, south, east, north]: [number, number, number, number]): Projection {
  const [a, b] = [south + (north - south) / 6, north - (north - south) / 6].map((v) => clamp(v, 80) * RAD);
  const tan = (p: number) => Math.tan(Math.PI / 4 + p / 2);
  const n = Math.abs(a - b) < 1e-6 ? Math.sin(a) : Math.log(Math.cos(a) / Math.cos(b)) / Math.log(tan(b) / tan(a));
  if (Math.abs(n) < 1e-6) return mercator; // both sides of the equator alike
  const f = (Math.cos(a) * tan(a) ** n) / n;
  const middle = (west + east) / 2;
  return (lon, lat) => {
    const r = f / tan(clamp(lat, 85) * RAD) ** n;
    const t = n * (lon - middle) * RAD;
    return [r * Math.sin(t), r * Math.cos(t)];
  };
}

/** The globe, seen from above a place. */
export function orthographic([lon0, lat0]: [number, number]): Projection {
  const s = Math.sin(lat0 * RAD);
  const k = Math.cos(lat0 * RAD);
  const raw = (lon: number, lat: number) => {
    const l = (lon - lon0) * RAD;
    const p = lat * RAD;
    return {
      x: Math.cos(p) * Math.sin(l),
      y: -(k * Math.sin(p) - s * Math.cos(p) * Math.cos(l)),
      front: s * Math.sin(p) + k * Math.cos(p) * Math.cos(l),
    };
  };
  const project: Projection = (lon, lat) => {
    const p = raw(lon, lat);
    return p.front >= 0 ? [p.x, p.y] : null;
  };
  project.edge = (lon, lat) => {
    const p = raw(lon, lat);
    const d = Math.hypot(p.x, p.y) || 1;
    return [p.x / d, p.y / d];
  };
  return project;
}

/** Places along the shortest way between two points. */
export function greatCircle(from: [number, number], to: [number, number], steps = 48): [number, number][] {
  const vector = ([lon, lat]: [number, number]) => [
    Math.cos(lat * RAD) * Math.cos(lon * RAD),
    Math.cos(lat * RAD) * Math.sin(lon * RAD),
    Math.sin(lat * RAD),
  ];
  const a = vector(from);
  const b = vector(to);
  const angle = Math.acos(
    clamp(
      a.reduce((t, v, i) => t + v * b[i], 0),
      1,
    ),
  );
  if (angle < 1e-6) return [from, to];
  return Array.from({ length: steps + 1 }, (_, i) => {
    const f = i / steps;
    const [x, y, z] = a.map((v, j) => (Math.sin((1 - f) * angle) * v + Math.sin(f * angle) * b[j]) / Math.sin(angle));
    return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
  });
}
