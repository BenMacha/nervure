import { isNum, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { featuresOf } from '../../geo/features.ts';
import type { Projected } from '../../geo/projections.ts';
import type { GeoFeature, MapBase } from '../../specs/map.ts';
import { controls, fitTo, idOf, pathOf, projectionOf } from './map.ts';

// Maps
export interface MapFrame {
  features: GeoFeature[];
  /** Outline of each feature, in the order of `features`; null when it is not seen. */
  shapes: (SVGPathElement | null)[];
  /** Place in the drawing; null when it is hidden or not a number. */
  at: (lon: number, lat: number) => Projected | null;
  clip: SVGElement;
  /** The empty part of the map, under everything. */
  back: SVGElement;
  height: number;
  globe: boolean;
  /** Adds the zoom buttons last, over the marks. */
  zoom: () => void;
}

/** The base of the map types drawn over a pale map: projection, fit, outline, zoom. */
export function mapFrame(c: Ctx, s: MapBase, bottom: number, more: number[][] = [], top = 0): MapFrame {
  const features = s.geo ? featuresOf(s.geo, s.object) : [];
  const project = projectionOf(s, features, c.view.rotate);
  const height = Math.max(10, c.h - bottom);
  const fit = fitTo(c, project, features, Math.max(10, height - top), more);
  const place = (p: Projected): Projected => {
    const [x, y] = fit(p);
    return [x, y + top];
  };
  const at = (lon: number, lat: number) => {
    const p = isNum(lon) && isNum(lat) ? project(lon, lat) : null;
    return p && place(p);
  };
  const clip = svgEl('svg', { x: 0, y: 0, width: c.w, height, overflow: 'hidden', 'data-part': 'map' }, c.svg);
  const centre = place([0, 0]);
  const radius = Math.abs(place([1, 0])[0] - centre[0]);
  if (project.edge)
    svgEl(
      'circle',
      { cx: centre[0], cy: centre[1], r: radius, fill: c.theme.grid, 'fill-opacity': 0.2, 'data-part': 'sphere' },
      clip,
    );
  const back = svgEl('rect', { width: c.w, height, fill: 'transparent', 'data-part': 'hover' }, clip);
  const base = svgEl('g', { 'data-part': 'outline' }, clip);
  const shapes = features.map((f) => {
    const d = pathOf(f, project, place);
    return d
      ? svgEl(
          'path',
          {
            d,
            fill: c.theme.grid,
            'fill-opacity': 0.6,
            'fill-rule': 'evenodd',
            stroke: c.theme.halo,
            'stroke-width': 0.7,
            'data-series': idOf(f, s.key),
          },
          base,
        )
      : null;
  });
  return {
    features,
    shapes,
    at,
    clip,
    back,
    height,
    globe: !!project.edge,
    zoom: () => {
      if (s.zoom) controls(c, back, clip, height, !!project.edge, s.rotate ?? [10, 25], radius);
    },
  };
}

/** Seeded numbers between 0 and 1: the same dots at each drawing. */
export function seeded(seed: number): () => number {
  let t = (seed * 2654435761) >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), t | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
