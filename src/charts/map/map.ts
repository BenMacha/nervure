import { clickable, gradient, hover, isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { areaOf, extent, featuresOf, linesOf } from '../../geo/features.ts';
import {
  conic,
  equalEarth,
  equirectangular,
  gallPeters,
  greatCircle,
  mercator,
  naturalEarth,
  orthographic,
  type Projected,
  type Projection,
} from '../../geo/projections.ts';
import type { GeoFeature, MapSpec } from '../../specs/map.ts';
import { series } from '../shared.ts';

const n = (v: number) => Math.round(v * 10) / 10;
/** Properties hold anything: only text and numbers name a place. */
const label = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');
export const idOf = (f: GeoFeature, key?: string) => label(key ? f.properties?.[key] : f.id);
export const nameOf = (f: GeoFeature, s: Pick<MapSpec, 'key' | 'nameKey'>) =>
  label(f.properties?.[s.nameKey ?? 'name']) || idOf(f, s.key);

export function projectionOf(
  s: Pick<MapSpec, 'projection' | 'rotate'>,
  features: GeoFeature[],
  turned: [number, number] | null,
): Projection {
  switch (s.projection) {
    case 'equirectangular':
      return equirectangular;
    case 'naturalEarth':
      return naturalEarth;
    case 'equalEarth':
      return equalEarth;
    case 'gallPeters':
      return gallPeters;
    case 'conic':
      return conic(extent(features));
    case 'orthographic':
      return orthographic(turned ?? s.rotate ?? [10, 25]);
    default:
      return mercator;
  }
}

/** Scale and offset that make the map, and some more places, fill the drawing. */
export function fitTo(
  c: Ctx,
  project: Projection,
  features: GeoFeature[],
  height: number,
  more: number[][] = [],
): (p: Projected) => Projected {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  if (project.edge) [x0, y0, x1, y1] = [-1, -1, 1, 1];
  else
    for (const points of [...features.flatMap((f) => linesOf(f).map((l) => l.points)), more])
      for (const [lon, lat] of points) {
        const p = project(lon, lat);
        if (p) {
          x0 = Math.min(x0, p[0]);
          x1 = Math.max(x1, p[0]);
          y0 = Math.min(y0, p[1]);
          y1 = Math.max(y1, p[1]);
        }
      }
  if (!Number.isFinite(x0)) return (p) => p;
  const k = Math.min((c.w - 8) / (x1 - x0 || 1), (height - 8) / (y1 - y0 || 1)) * c.view.scale;
  return (p) => [c.w / 2 + c.view.x + (p[0] - (x0 + x1) / 2) * k, height / 2 + c.view.y + (p[1] - (y0 + y1) / 2) * k];
}

export function pathOf(f: GeoFeature, project: Projection, at: (p: Projected) => Projected): string {
  let d = '';
  for (const { points, closed } of linesOf(f)) {
    let pen = false;
    let seen = false;
    let ring = '';
    for (const [lon, lat] of points) {
      const front = project(lon, lat);
      seen ||= front !== null;
      const p = front ?? (closed ? (project.edge?.(lon, lat) ?? null) : null);
      if (!p) {
        pen = false;
        continue;
      }
      const [x, y] = at(p);
      ring += `${pen ? 'L' : 'M'}${n(x)} ${n(y)}`;
      pen = true;
    }
    if (seen && ring) d += closed ? `${ring}Z` : ring;
  }
  return d;
}

const hex = (color: string): number[] | null => {
  const m = /^#([0-9a-f]{6})$/i.exec(color);
  return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : null;
};
/** Fill of a value between 0 and 1: a mix of two colours of the list, or one colour made lighter. */
export function shade(colors: string[], f: number): { fill: string; opacity: number } {
  if (colors.length < 2) return { fill: colors[0], opacity: 0.15 + 0.85 * f };
  const i = Math.min(colors.length - 2, Math.floor(f * (colors.length - 1)));
  const t = f * (colors.length - 1) - i;
  const a = hex(colors[i]);
  const b = hex(colors[i + 1]);
  return {
    fill:
      a && b
        ? `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`
        : colors[Math.round(f * (colors.length - 1))],
    opacity: 1,
  };
}

function draw(c: Ctx, s: MapSpec): void {
  const features = featuresOf(s.geo, s.object);
  const project = projectionOf(s, features, c.view.rotate);
  const values = Object.values(s.values ?? {}).filter(isNum);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const height = c.h - (s.legend && values.length ? 34 : 0);
  const at = fitTo(c, project, features, height);
  const colors = Array.isArray(s.color) ? s.color : [c.color('map', s.color, 0)];
  const clip = svgEl('svg', { x: 0, y: 0, width: c.w, height, overflow: 'hidden', 'data-part': 'map' }, c.svg);
  const centre = at([0, 0]);
  const rim = at([1, 0]);
  if (project.edge)
    svgEl(
      'circle',
      {
        cx: centre[0],
        cy: centre[1],
        r: rim[0] - centre[0],
        fill: c.theme.grid,
        'fill-opacity': 0.35,
        stroke: c.theme.grid,
        'data-part': 'sphere',
      },
      clip,
    );
  const back = svgEl('rect', { width: c.w, height, fill: 'transparent', 'data-part': 'hover' }, clip);
  const g = svgEl('g', { 'data-part': 'series' }, clip);
  features.forEach((f, i) => {
    const d = pathOf(f, project, at);
    if (!d) return;
    const id = idOf(f, s.key);
    const v = s.values?.[id];
    const filled = linesOf(f).some((l) => l.closed);
    const paint = isNum(v) ? shade(colors, hi > lo ? (v - lo) / (hi - lo) : 1) : { fill: c.theme.grid, opacity: 1 };
    const e = svgEl(
      'path',
      {
        d,
        fill: filled ? paint.fill : 'none',
        'fill-opacity': filled ? paint.opacity : undefined,
        'fill-rule': 'evenodd',
        stroke: filled ? c.theme.halo : c.theme.muted,
        'stroke-width': 0.7,
        'data-series': id,
      },
      g,
    );
    if (c.anim) c.animate(e, [{ opacity: 0 }, { opacity: 1 }], 500, Math.min(700, i * 6));
    hover(
      c,
      e,
      (x, y) => {
        e.setAttribute('stroke', c.theme.strong);
        c.tip(x, y, nameOf(f, s), [
          ...(s.values
            ? [{ color: isNum(v) ? paint.fill : undefined, name: '', value: isNum(v) ? c.fmt(v) : '\u2013' }]
            : []),
          ...(s.area ? [{ name: '', value: `${c.fmt(Math.round(areaOf(f)))} km²` }] : []),
        ]);
      },
      () => {
        e.setAttribute('stroke', filled ? c.theme.halo : c.theme.muted);
      },
    );
    if (s.onFeatureClick)
      clickable(e, nameOf(f, s), () => {
        s.onFeatureClick?.(id, f);
      });
  });
  drawRoutes(c, s, project, at, clip);
  drawPoints(c, s, project, at, clip);
  if (s.legend && values.length) drawScale(c, colors, lo, hi);
  if (s.zoom) controls(c, back, g, height, project.edge !== undefined, s.rotate ?? [10, 25], rim[0] - centre[0]);
}

function drawRoutes(c: Ctx, s: MapSpec, project: Projection, at: (p: Projected) => Projected, parent: Element): void {
  const layer = series(c);
  parent.appendChild(layer);
  (s.routes ?? []).forEach((r, i) => {
    let d = '';
    let before: Projected | null = null;
    for (const [lon, lat] of greatCircle(r.from, r.to)) {
      const p = project(lon, lat);
      const here: Projected | null = p ? at(p) : null;
      // A jump across the map is the other side of the world: the line is cut there.
      if (here) d += `${before && Math.abs(here[0] - before[0]) < c.w / 2 ? 'L' : 'M'}${n(here[0])} ${n(here[1])}`;
      before = here;
    }
    if (!d) return;
    const color = c.color(r.label ?? 'route', r.color, i + 1);
    const e = svgEl(
      'path',
      { d, fill: 'none', stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'data-part': 'route' },
      layer,
    );
    if (c.anim) {
      e.setAttribute('pathLength', '1');
      c.animate(
        e,
        [
          { strokeDasharray: '1', strokeDashoffset: '1' },
          { strokeDasharray: '1', strokeDashoffset: '0' },
        ],
        1200,
        400 + i * 150,
      );
    }
    if (r.label) {
      const name = r.label;
      hover(c, e, (x, y) => {
        c.tip(x, y, name, []);
      });
    }
  });
}

function drawPoints(c: Ctx, s: MapSpec, project: Projection, at: (p: Projected) => Projected, parent: Element): void {
  const layer = series(c);
  parent.appendChild(layer);
  const max = Math.max(0, ...(s.points ?? []).map((p) => p.value ?? 0));
  [...(s.points ?? [])]
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))
    .forEach((p, i) => {
      const place = project(p.lon, p.lat);
      if (!place) return;
      const [cx, cy] = at(place);
      const r = p.value !== undefined && max ? 3 + Math.sqrt(Math.max(0, p.value) / max) * 15 : 4.5;
      const color = c.color(p.label, p.color, 1);
      const e = svgEl(
        'circle',
        {
          cx,
          cy,
          r,
          fill: color,
          'fill-opacity': 0.75,
          stroke: c.theme.halo,
          'data-part': 'point',
          'data-series': p.label,
        },
        layer,
      );
      if (c.anim) {
        e.style.transformOrigin = `${cx}px ${cy}px`;
        c.animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 500, 500 + Math.min(600, i * 30));
      }
      hover(c, e, (x, y) => {
        c.tip(x, y, p.label, p.value !== undefined ? [{ color, name: '', value: c.fmt(p.value) }] : []);
      });
      if (s.onPointClick)
        clickable(e, p.label, () => {
          s.onPointClick?.(p);
        });
    });
}

/** From the lowest to the highest value, under the map. */
export function drawScale(c: Ctx, colors: string[], lo: number, hi: number): void {
  const g = svgEl('g', { 'data-part': 'legend' }, c.svg);
  const w = Math.min(220, c.w * 0.5);
  const x = (c.w - w) / 2;
  const y = c.h - 26;
  if (colors.length < 2)
    svgEl('rect', { x, y, width: w, height: 8, rx: 4, fill: gradient(c, colors[0], 0.15, 1, true) }, g);
  else
    Array.from({ length: 24 }, (_, i) =>
      svgEl('rect', { x: x + (i * w) / 24, y, width: w / 24 + 0.5, height: 8, fill: shade(colors, i / 23).fill }, g),
    );
  text(c, x, y + 21, c.fmt(lo), g, { size: 11 });
  text(c, x + w, y + 21, c.fmt(hi), g, { anchor: 'end', size: 11 });
}

/** Zooms by `k` around a point of the drawing; a globe stays in the middle. */
export function zoomAt(c: Ctx, k: number, px: number, py: number, height: number, globe = false): void {
  const v = c.view;
  const next = Math.max(1, Math.min(24, v.scale * k));
  const f = next / v.scale;
  const dx = px - c.w / 2;
  const dy = py - height / 2;
  v.x = globe || next === 1 ? 0 : dx - (dx - v.x) * f;
  v.y = globe || next === 1 ? 0 : dy - (dy - v.y) * f;
  v.scale = next;
  c.hide();
  c.redraw();
}

/** Drag, ctrl + wheel, and three buttons. The plain wheel keeps scrolling the page. */
export function controls(
  c: Ctx,
  back: SVGElement,
  map: SVGElement,
  height: number,
  globe: boolean,
  start: [number, number],
  radius: number,
): void {
  const v = c.view;
  const redraw = () => {
    c.hide();
    c.redraw();
  };
  const zoomBy = (k: number, px = c.w / 2, py = height / 2) => {
    zoomAt(c, k, px, py, height, globe);
  };
  const reset = () => {
    v.scale = 1;
    v.x = 0;
    v.y = 0;
    v.rotate = null;
    redraw();
  };
  const buttons = svgEl('g', { 'data-part': 'controls' }, c.svg);
  (
    [
      [
        '+',
        'Zoom in',
        () => {
          zoomBy(1.6);
        },
      ],
      [
        '\u2212',
        'Zoom out',
        () => {
          zoomBy(1 / 1.6);
        },
      ],
      ['\u21ba', 'Reset', reset],
    ] as const
  ).forEach(([sign, label, action], i) => {
    const b = svgEl('g', { transform: `translate(${c.w - 30} ${height - 92 + i * 30})` }, buttons);
    svgEl('rect', { width: 26, height: 26, rx: 6, fill: c.theme.surface, stroke: c.theme.grid }, b);
    text(c, 13, 18, sign, b, { anchor: 'middle', size: 15, fill: c.theme.strong });
    clickable(b, label, action);
  });
  const target = c.root;
  const inMap = (e: Event) => back.contains(e.target as Node) || map.contains(e.target as Node);
  // The drawing is replaced at each step, so the moves are followed on the window.
  const down = (e: PointerEvent) => {
    if (!inMap(e) || (!globe && v.scale === 1) || (e.pointerType === 'touch' && !globe && v.scale === 1)) return;
    let { clientX: x, clientY: y } = e;
    let [lon, lat] = v.rotate ?? start;
    let frame = 0;
    const move = (m: PointerEvent) => {
      const dx = m.clientX - x;
      const dy = m.clientY - y;
      x = m.clientX;
      y = m.clientY;
      if (globe) {
        const k = 57 / Math.max(20, radius);
        lon -= dx * k;
        lat = Math.max(-85, Math.min(85, lat + dy * k));
        v.rotate = [lon, lat];
      } else {
        v.x += dx;
        v.y += dy;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(redraw);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  for (const e of [back, map]) {
    e.style.cursor = globe || v.scale > 1 ? 'grab' : '';
    e.style.touchAction = globe || v.scale > 1 ? 'none' : '';
    e.addEventListener('pointerdown', down);
    e.addEventListener(
      'wheel',
      (w) => {
        if (!w.ctrlKey && !w.metaKey) return;
        w.preventDefault();
        const b = target.getBoundingClientRect();
        zoomBy(w.deltaY < 0 ? 1.2 : 1 / 1.2, w.clientX - b.left, w.clientY - b.top - c.top);
      },
      { passive: false },
    );
    e.addEventListener('dblclick', reset);
  }
}

export const map: ChartDefinition<MapSpec> = {
  draw,
  describe: (s) => {
    const f = featuresOf(s.geo, s.object);
    return `${f.length} places${s.values ? `, ${Object.keys(s.values).length} values` : ''}${s.points ? `, ${s.points.length} points` : ''}`;
  },
  table: (s) => [
    ['Id', 'Name', 'Value'],
    ...featuresOf(s.geo, s.object).map((f) => [idOf(f, s.key), nameOf(f, s), s.values?.[idOf(f, s.key)] ?? null]),
    ...(s.points ?? []).map((p) => [p.id ?? '', p.label, p.value ?? null]),
  ],
};
