import { svgEl, type Attrs } from './dom.ts';
import type { PointShape } from '../types.ts';

const n = (v: number) => Math.round(v * 100) / 100;
const poly = (points: [number, number][]) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;

/** Outline of a shape centred on a point, `r` pixels from its centre. */
export function shapePath(shape: PointShape, x: number, y: number, r: number): string {
  const a = r * 0.88;
  const w = r * 0.38;
  switch (shape) {
    case 'square':
      return poly([
        [x - a, y - a],
        [x + a, y - a],
        [x + a, y + a],
        [x - a, y + a],
      ]);
    case 'rect-rot':
      return poly([
        [x, y - r * 1.2],
        [x + r * 1.2, y],
        [x, y + r * 1.2],
        [x - r * 1.2, y],
      ]);
    case 'diamond':
      return poly([
        [x, y - r * 1.25],
        [x + r * 0.8, y],
        [x, y + r * 1.25],
        [x - r * 0.8, y],
      ]);
    case 'triangle':
      return poly([
        [x, y - r * 1.2],
        [x + r * 1.1, y + r * 0.8],
        [x - r * 1.1, y + r * 0.8],
      ]);
    case 'cross':
      return poly([
        [x - w, y - r],
        [x + w, y - r],
        [x + w, y - w],
        [x + r, y - w],
        [x + r, y + w],
        [x + w, y + w],
        [x + w, y + r],
        [x - w, y + r],
        [x - w, y + w],
        [x - r, y + w],
        [x - r, y - w],
        [x - w, y - w],
      ]);
    case 'star':
      return poly(
        Array.from({ length: 10 }, (_, i): [number, number] => {
          const d = i % 2 ? r * 0.5 : r * 1.3;
          const t = (i * Math.PI) / 5;
          return [x + d * Math.sin(t), y - d * Math.cos(t)];
        }),
      );
    default:
      return '';
  }
}

/** A point drawn as a circle or another shape; it keeps the attributes given (fill, stroke, data-series). */
export function marker(
  shape: PointShape | undefined,
  x: number,
  y: number,
  r: number,
  attrs: Attrs,
  parent: Element,
): SVGElement {
  const size = Math.max(0.5, r);
  return !shape || shape === 'circle'
    ? svgEl('circle', { cx: x, cy: y, r: size, ...attrs }, parent)
    : svgEl('path', { d: shapePath(shape, x, y, size), 'stroke-linejoin': 'round', ...attrs }, parent);
}
