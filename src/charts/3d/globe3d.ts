import { clickable, text, type Ctx } from '../../core/context.ts';
import { fit, nextId, svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { featuresOf } from '../../geo/features.ts';
import type { Globe3DSpec } from '../../specs/3d.ts';
import type { GeoFeature, Position } from '../../specs/map.ts';
import { grow } from '../shared.ts';
import {
  camera,
  clamp,
  faint,
  line,
  mark,
  middle,
  normalOf,
  nothing,
  outline,
  paint,
  ramp,
  turnable,
  viewOf,
  type Camera,
  type Face,
  type Vec,
} from './space.ts';

const RAD = Math.PI / 180;
const LOW = -80;
const HIGH = 80;

/** A place of the globe of radius 1: longitude 0 faces the eye at azimuth 0, the north pole is up. */
const at = (lon: number, lat: number, r = 1): Vec => [
  r * Math.cos(lat * RAD) * Math.sin(lon * RAD),
  -r * Math.cos(lat * RAD) * Math.cos(lon * RAD),
  r * Math.sin(lat * RAD),
];
const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const plus = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const times = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];

/** The view that faces the data: the eye above the middle of the places. */
function home(s: Globe3DSpec): [number, number] {
  const data = (s.data ?? []).filter((d) => Number.isFinite(d.lon) && Number.isFinite(d.lat));
  if (!data.length) return [0, 20];
  const [x, y] = data.reduce(([a, b], d) => [a + Math.sin(d.lon * RAD), b + Math.cos(d.lon * RAD)], [0, 0]);
  const lon = Math.atan2(x, y) / RAD;
  const lat = data.reduce((t, d) => t + d.lat, 0) / data.length;
  return [-lon, clamp(lat, -45, 45)];
}
const viewFor = (c: Ctx, s: Globe3DSpec) => {
  const [a, e] = home(s);
  return viewOf(c, s, a, e, LOW, HIGH);
};

function polygons(f: GeoFeature): Position[][][] {
  const g = f.geometry;
  if (g?.type === 'Polygon') return [g.coordinates as Position[][]];
  if (g?.type === 'MultiPolygon') return g.coordinates as Position[][][];
  return [];
}

/** A camera on the globe: the camera of the family, scaled so that a ball of radius `R` fills the frame. */
function globeCamera(c: Ctx, s: Globe3DSpec, R: number, top: number, bottom: number): Camera {
  const v = viewFor(c, s);
  const base = camera(v, [-1, 1, -1, 1, -1, 1], { x: 0, y: 0, w: 100, h: 100 });
  const room = Math.max(1, Math.min(c.w - 12, c.h - top - bottom));
  const k = room / (2 * R);
  const [ox, oy] = base.at(0, 0, 0);
  const cx = c.w / 2;
  const cy = top + (c.h - top - bottom) / 2;
  const f = k / base.k;
  return {
    ...base,
    k,
    at: (x, y, z) => {
      const [u, w] = base.at(x, y, z);
      return [cx + (u - ox) * f, cy + (w - oy) * f];
    },
  };
}

/** A column standing out of the globe at `p`, from the ground to `r`. */
function column(lon: number, lat: number, r: number, half: number, spike: boolean): Face[] {
  const u = at(lon, lat);
  const e: Vec = [Math.cos(lon * RAD), Math.sin(lon * RAD), 0];
  const n: Vec = [
    -Math.sin(lat * RAD) * Math.sin(lon * RAD),
    Math.sin(lat * RAD) * Math.cos(lon * RAD),
    Math.cos(lat * RAD),
  ];
  const corner = (k: number, radius: number, w: number): Vec => {
    const [a, b] = [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ][k];
    return plus(plus(times(u, radius), e, a * w), n, b * w);
  };
  const base = [0, 1, 2, 3].map((k) => corner(k, 0.995, half));
  const tops = [0, 1, 2, 3].map((k) => corner(k, r, spike ? 0 : half));
  const centre = times(u, (1 + r) / 2);
  const faces: Face[] = [];
  const add = (pts: Vec[]) => {
    let nn = normalOf(pts);
    // every face looks out of the column
    if (dot(nn, plus(middle(pts), centre, -1)) < 0) nn = times(nn, -1);
    faces.push({ pts, n: nn });
  };
  for (let k = 0; k < 4; k++)
    add(spike ? [base[k], base[(k + 1) % 4], tops[0]] : [base[k], base[(k + 1) % 4], tops[(k + 1) % 4], tops[k]]);
  if (!spike) add(tops);
  return faces;
}

function draw(c: Ctx, s: Globe3DSpec): void {
  const data = (s.data ?? [])
    .map((d, i) => ({ ...d, i }))
    .filter((d) => Number.isFinite(d.lon) && Number.isFinite(d.lat) && Number.isFinite(d.value));
  const small = c.w < 150 || c.h < 90;
  const most = Math.max(0, ...data.map((d) => d.value));
  const tall = clamp(s.height ?? 0.5, 0.05, 1.5);
  const R = 1 + tall;
  const cam = globeCamera(c, s, R, small ? 4 : s.rotate ? 32 : 8, small ? 4 : 8);
  const v = cam.view;
  const [a, e] = [v.azimuth * RAD, v.elevation * RAD];
  const E: Vec = [-Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)];
  const [cx, cy] = cam.at(0, 0, 0);
  const k = cam.k;
  c.area = { x: cx - k, y: cy - k, width: 2 * k, height: 2 * k };
  const p = c.theme.palette[0] ?? '#30466b';
  const colors = Array.isArray(s.color) ? s.color : [faint(c, s.color ?? p, 0.55), s.color ?? p];
  const colorOf = (d: (typeof data)[number]) => d.color ?? ramp(colors, most > 0 ? Math.max(0, d.value) / most : 0);
  const height = (value: number) => 1 + (most > 0 ? (Math.max(0, value) / most) * tall : 0) + 0.004;
  const spike = s.shape === 'spike';
  const half = clamp(0.5 / Math.sqrt(Math.max(1, data.length)), 0.012, 0.035) * (spike ? 1.4 : 1);
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const columns = data.map((d) => {
    const r = height(d.value);
    const one = svgEl('g', { 'data-series': d.name }, g);
    return { d, r, one, faces: column(d.lon, d.lat, r, half, spike), deep: dot(at(d.lon, d.lat, (1 + r) / 2), E) };
  });
  const back = columns.filter((col) => dot(at(col.d.lon, col.d.lat), E) < 0).sort((x, y) => x.deep - y.deep);
  const front = columns.filter((col) => !back.includes(col)).sort((x, y) => x.deep - y.deep);
  for (const col of back) {
    g.appendChild(col.one);
    paint(cam, col.faces, colorOf(col.d), col.one);
  }
  // the sea, with a darker rim that makes it round
  const ball = svgEl('g', { 'data-part': 'globe' }, g);
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const grad = svgEl('radialGradient', { id, cx: 0.42, cy: 0.38, r: 0.62 }, defs);
  svgEl('stop', { offset: 0, 'stop-color': c.theme.surface, 'stop-opacity': 0 }, grad);
  svgEl('stop', { offset: 1, 'stop-color': c.theme.strong, 'stop-opacity': 0.16 }, grad);
  svgEl('circle', { cx, cy, r: k, fill: c.theme.grid, 'fill-opacity': 0.45 }, ball);
  // meridians and parallels, their near side only
  const grid: string[] = [];
  const arc = (pts: Vec[]) => {
    let run: [number, number][] = [];
    for (const q of pts) {
      if (dot(q, E) >= 0) run.push(cam.at(...q));
      else {
        if (run.length > 1) grid.push(line(run));
        run = [];
      }
    }
    if (run.length > 1) grid.push(line(run));
  };
  for (let lon = -180; lon < 180; lon += 30) arc(Array.from({ length: 37 }, (_, i) => at(lon, -90 + i * 5)));
  for (let lat = -60; lat <= 60; lat += 30) arc(Array.from({ length: 73 }, (_, i) => at(-180 + i * 5, lat)));
  if (!small)
    svgEl(
      'path',
      { d: grid.join(''), fill: 'none', stroke: c.theme.muted, 'stroke-opacity': 0.25, 'stroke-width': 0.6 },
      ball,
    );
  // land: a point behind the globe goes to its rim, so that a coast that turns away ends on the edge
  if (s.geo) {
    let features: GeoFeature[] = [];
    try {
      features = featuresOf(s.geo, s.object);
    } catch {
      features = [];
    }
    const paths: string[] = [];
    for (const f of features)
      for (const poly of polygons(f))
        for (const ring of poly) {
          const pts: Vec[] = [];
          ring.forEach(([lon, lat], i) => {
            const [lon2, lat2] = ring[(i + 1) % ring.length];
            const steps = Math.min(
              30,
              Math.max(1, Math.ceil(Math.max(Math.abs(lon2 - lon), Math.abs(lat2 - lat)) / 4)),
            );
            if (Math.abs(lon2 - lon) > 180) {
              pts.push(at(lon, lat));
              return;
            }
            for (let t = 0; t < steps; t++)
              pts.push(at(lon + ((lon2 - lon) * t) / steps, lat + ((lat2 - lat) * t) / steps));
          });
          if (!pts.some((q) => dot(q, E) > 0)) continue;
          paths.push(
            outline(
              pts.map((q) => {
                const d = dot(q, E);
                if (d >= 0) return cam.at(...q);
                const flat = plus(q, E, -d);
                const l = Math.hypot(...flat) || 1;
                return cam.at(...times(flat, 1 / l));
              }),
            ),
          );
        }
    if (paths.length)
      svgEl(
        'path',
        {
          d: paths.join(''),
          fill: c.theme.muted,
          'fill-opacity': 0.42,
          stroke: c.theme.surface,
          'stroke-width': 0.6,
          'stroke-linejoin': 'round',
        },
        ball,
      );
  }
  svgEl('circle', { cx, cy, r: k, fill: `url(#${id})`, stroke: c.theme.muted, 'stroke-opacity': 0.35 }, ball);
  for (const col of front) {
    g.appendChild(col.one);
    paint(cam, col.faces, colorOf(col.d), col.one);
  }
  if (!data.length) {
    if (!s.geo) nothing(c);
    return;
  }
  const F = c.theme.font;
  const named = new Set(
    c.w >= 300 && c.h >= 180
      ? [...front]
          .filter((col) => dot(at(col.d.lon, col.d.lat), E) > 0.25)
          .sort((x, y) => y.d.value - x.d.value)
          .slice(0, 4)
          .map((col) => col.d.i)
      : [],
  );
  const labels = svgEl('g', { 'data-part': 'labels' }, c.svg);
  columns.forEach((col, index) => {
    const { d } = col;
    const color = colorOf(d);
    const [tx, ty] = cam.at(...at(d.lon, d.lat, col.r));
    const [bx, by] = cam.at(...at(d.lon, d.lat));
    const rows = [{ color, name: '', value: d.label ?? c.fmt(d.value) }];
    mark(c, col.one, { label: d.name, value: d.value, index, color, item: d, title: d.name, rows, x: tx, y: ty });
    if (s.onItemClick && d.id !== undefined) clickable(col.one, d.name, () => s.onItemClick!(d.id!));
    grow(c, col.one, bx, by, '', 200 + index * 30, 600);
    if (named.has(d.i)) {
      const t = text(c, tx, ty - 6, fit(d.name, 90, 11, F), labels, { anchor: 'middle', size: 11, weight: 600 });
      t.setAttribute('stroke', c.theme.surface);
      t.setAttribute('stroke-width', '3');
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke-linejoin', 'round');
    }
  });
}

export const globe3d: ChartDefinition<Globe3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewFor(c, s), LOW, HIGH);
  },
  describe: (s) => `3D globe, ${(s.data ?? []).length} places`,
  table: (s) => [['', 'Longitude', 'Latitude', 'Value'], ...(s.data ?? []).map((d) => [d.name, d.lon, d.lat, d.value])],
};
