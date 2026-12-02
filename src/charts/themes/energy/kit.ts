import { text, type Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { polar, ringPath } from '../../../core/path.ts';
import { tips } from '../../shared.ts';
import type { PowerSource } from '../../../specs/themes-energy.ts';

export {
  ALERT,
  band,
  clamp,
  clockTicks,
  FAIR,
  HIGH,
  hhmm,
  LOW,
  minutes,
  names,
  OK,
  one,
  plot,
  rule,
  scrub,
  stat,
  WATCH,
} from '../../health/kit.ts';

/** Usual colours of the sources of power; they read on a light and a dark ground. */
export const SOURCE: Record<PowerSource, string> = {
  nuclear: '#e9b44c',
  hydro: '#3d7fc9',
  wind: '#5cc7ba',
  solar: '#f6d743',
  gas: '#d1785b',
  coal: '#6b6560',
  oil: '#8c5a3c',
  bio: '#6fae4f',
  imports: '#9b7fcf',
  storage: '#c66aa6',
  other: '#9aa5ad',
};
export const sourceName: Record<PowerSource, string> = {
  nuclear: 'Nuclear',
  hydro: 'Hydro',
  wind: 'Wind',
  solar: 'Solar',
  gas: 'Gas',
  coal: 'Coal',
  oil: 'Oil',
  bio: 'Bioenergy',
  imports: 'Imports',
  storage: 'Storage',
  other: 'Other',
};

/** Text with a halo of the ground around it, readable over lines and bands. */
export function halo(
  c: Ctx,
  x: number,
  y: number,
  s: string,
  parent: Element,
  o: { anchor?: 'start' | 'middle' | 'end'; size?: number; fill?: string; weight?: number } = {},
): SVGTextElement {
  const t = text(c, x, y, s, parent, o);
  t.setAttribute('paint-order', 'stroke');
  t.setAttribute('stroke', c.theme.surface);
  t.setAttribute('stroke-width', '3');
  t.setAttribute('stroke-linejoin', 'round');
  return t;
}

/** A number written with at most `digits` decimals, in the locale. */
export const num = (c: Ctx, v: number, digits = 1): string =>
  new Intl.NumberFormat(c.locale, { maximumFractionDigits: digits }).format(v);

/** Finite values only, as numbers. */
export const finite = (list: readonly (number | null | undefined)[] | undefined): number[] =>
  (list ?? []).filter((v): v is number => v != null && Number.isFinite(v));

/** Minutes after midnight on a 24-hour dial: the angle in radians, 0 at the top (midnight), clockwise. */
export const dayAngle = (m: number): number => (m / 1440) * Math.PI * 2;

const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
/** 225 → "SW". */
export const compass = (deg: number): string => POINTS[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];

export interface Dial {
  cx: number;
  cy: number;
  r: number;
  /** Angle of a share of the dial, 0 to 1. */
  angle: (t: number) => number;
  g: SVGGElement;
}
/**
 * A round dial opening at the bottom: coloured bands (each with a tooltip), ticks with their labels, and the room
 * under the centre for figures. `bottom` is the room kept below the drawing.
 */
export function dial(
  c: Ctx,
  parent: SVGGElement,
  bands: { from: number; to: number; color: string; name: string; rows?: { name: string; value: string }[] }[],
  ticks: { t: number; label: string }[],
  o: { sweep?: number; bottom?: number; width?: number; area?: { x: number; y: number; w: number; h: number } } = {},
): Dial {
  const half = (o.sweep ?? 0.75) * Math.PI;
  const angle = (t: number) => -half + Math.max(0, Math.min(1, t)) * 2 * half;
  const a = o.area ?? { x: 0, y: 0, w: c.w, h: c.h };
  const room = a.h - (o.bottom ?? 0);
  const low = 1 + Math.max(0.35, Math.cos(Math.PI - half));
  const r = Math.max(10, Math.min(a.w / 2 - 8, (room - 10) / low));
  const cx = a.x + a.w / 2;
  const cy = a.y + Math.max(0, (room - 10 - r * low) / 2) + r + 6;
  const w = Math.max(4, r * (o.width ?? 0.14));
  const g = svgEl('g', {}, parent);
  for (const b of bands) {
    if (b.to <= b.from) continue;
    const e = svgEl(
      'path',
      {
        d: ringPath(cx, cy, r - w, r, angle(b.from), angle(b.to)),
        fill: b.color,
        stroke: c.theme.surface,
        'stroke-width': 1,
        'data-part': 'band',
      },
      g,
    );
    tips(c, e, b.name, b.rows ?? []);
  }
  if (r >= 40)
    for (const k of ticks) {
      const [x1, y1] = polar(cx, cy, r - w - 2, angle(k.t));
      const [x2, y2] = polar(cx, cy, r - w - 7, angle(k.t));
      svgEl('line', { x1, y1, x2, y2, stroke: c.theme.muted, 'stroke-width': 1.2 }, g);
      if (k.label) {
        const [lx, ly] = polar(cx, cy, r - w - 16, angle(k.t));
        text(c, lx, ly + 4, k.label, g, { anchor: 'middle', size: 10, fill: c.theme.muted });
      }
    }
  return { cx, cy, r, angle, g };
}

/** A needle from the centre of a dial to share `t`, turning in from the start while the chart moves. */
export function needle(c: Ctx, d: Dial, t: number, color: string, length = 0.78, width = 0.045): SVGPathElement {
  const deg = (d.angle(t) * 180) / Math.PI;
  const p = svgEl(
    'path',
    {
      d: `M${-d.r * width} 0L0 ${-d.r * length}L${d.r * width} 0Z`,
      fill: color,
      transform: `translate(${d.cx} ${d.cy}) rotate(${deg})`,
      'data-part': 'needle',
    },
    d.g,
  );
  if (c.anim)
    c.animate(
      p,
      [
        { transform: `translate(${d.cx}px, ${d.cy}px) rotate(${(d.angle(0) * 180) / Math.PI}deg)` },
        { transform: `translate(${d.cx}px, ${d.cy}px) rotate(${deg}deg)` },
      ],
      1200,
      0,
      'cubic-bezier(.34,1.3,.64,1)',
    );
  svgEl('circle', { cx: d.cx, cy: d.cy, r: Math.max(2, d.r * 0.06), fill: color }, d.g);
  return p;
}
