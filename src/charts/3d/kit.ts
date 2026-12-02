// Pieces shared by the second set of 3D charts: legends, shaded balls, marks found by the nearest point, side labels
// and a colour scale. Kept apart from space.ts so that each chart takes only what it uses.
import { addMark, legend, pointerAt, said, text, type Ctx, type Point, type Row } from '../../core/context.ts';
import { fit, nextId, svgEl } from '../../core/dom.ts';
import { line, ramp, roomy, shade, type Camera, type Face } from './space.ts';
import type { LegendOptions } from '../../types.ts';

/** The legend of the series, when there is room and more than one series (or the spec asks for it). */
export function seriesLegend(
  c: Ctx,
  s: { legend?: boolean | LegendOptions },
  all: { name: string; color: string }[],
  toggles = true,
): number {
  return s.legend !== false && roomy(c) && (s.legend || all.length > 1)
    ? legend(
        c,
        all.map((x) => ({ name: x.name, color: x.color })),
        toggles,
      )
    : 0;
}

/** A fill that makes a circle look like a ball lit from the top left: one gradient for each colour of a drawing. */
export function ball(c: Ctx, color: string): string {
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const known = defs.querySelector(`[data-ball="${color}"]`);
  if (known) return `url(#${known.id})`;
  const id = nextId();
  const g = svgEl('radialGradient', { id, cx: 0.36, cy: 0.32, r: 0.72, 'data-ball': color }, defs);
  (
    [
      [0, 0.55],
      [0.45, 0],
      [1, -0.42],
    ] as const
  ).forEach(([o, t]) => svgEl('stop', { offset: o, 'stop-color': shade(color, t) }, g));
  return `url(#${id})`;
}

export interface Spot {
  px: number;
  py: number;
  title: string;
  rows: Row[];
  point: Point;
}
/** Marks without a shape of their own: the pointer over `zone` shows the nearest one. */
export function nearest(c: Ctx, zone: SVGElement, spots: Spot[], group: number): void {
  for (const p of spots)
    addMark(c, { point: p.point, title: p.title, rows: p.rows, label: said(p.title, p.rows), x: p.px, y: p.py }, group);
  const show = (e: Event): void => {
    const [x, y] = pointerAt(c, e);
    let best: Spot | null = null;
    for (const p of spots) if (!best || Math.hypot(p.px - x, p.py - y) < Math.hypot(best.px - x, best.py - y)) best = p;
    if (!best) return;
    zone.setAttribute('opacity', '0.88');
    c.tip(best.px, best.py, best.title, best.rows, best.point);
  };
  zone.addEventListener('pointermove', show);
  zone.addEventListener('pointerdown', show);
  zone.addEventListener('pointerleave', () => {
    zone.removeAttribute('opacity');
    c.hide();
  });
}

/** Faces of several solids, each drawn whole, the farthest solid first. */
export function solids(
  cam: Camera,
  list: { faces: Face[]; color: string; key: number; parent: Element; attrs?: Record<string, string | number> }[],
): void {
  for (const one of list.sort((a, b) => a.key - b.key))
    for (const f of one.faces) {
      if (!cam.facing(f.n)) continue;
      const fill = shade(one.color, cam.tone(f.n));
      svgEl(
        'path',
        {
          d: `M${f.pts
            .map((p) =>
              cam
                .at(...p)
                .map((v) => v.toFixed(1))
                .join(' '),
            )
            .join('L')}Z`,
          fill,
          stroke: fill,
          'stroke-width': 0.6,
          'stroke-linejoin': 'round',
          ...one.attrs,
        },
        one.parent,
      );
    }
}

/** Names on the right of a drawing, pushed apart so that none covers another, with a line to their place. */
export function sideLabels(c: Ctx, labels: { x: number; y: number; text: string }[], room: number): void {
  if (!labels.length) return;
  const g = svgEl('g', { 'data-part': 'labels' }, c.svg);
  const at = c.w - room + 14;
  let last = -Infinity;
  labels
    .sort((a, b) => a.y - b.y)
    .forEach((l) => {
      const y = (last = Math.max(l.y, last + 15));
      svgEl(
        'path',
        {
          d: line([
            [l.x + 3, l.y],
            [at - 6, y],
            [at, y],
          ]),
          fill: 'none',
          stroke: c.theme.muted,
        },
        g,
      );
      text(c, at + 4, y + 4, fit(l.text, room - 20, 11, c.theme.font), g, { size: 11 });
    });
}

/** Colours of a scale: the spec's, else three of the palette. */
export const scaleColors = (c: Ctx, given?: string[]): string[] => {
  const p = c.theme.palette;
  return given?.length ? given : [p[0] ?? '#30466b', p[2] ?? '#2a9d8f', p[3] ?? '#e9b44c'];
};

/** A bar of the colour scale at the bottom, from the lowest value to the highest. Returns the height used. */
export function colorBar(c: Ctx, colors: string[], lo: number, hi: number): number {
  if (!roomy(c)) return 0;
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const grad = svgEl('linearGradient', { id, x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  for (let i = 0; i <= 8; i++) svgEl('stop', { offset: i / 8, 'stop-color': ramp(colors, i / 8) }, grad);
  const g = svgEl('g', { 'data-part': 'legend' }, c.svg);
  const w = Math.min(180, c.w * 0.5);
  const [x, y] = [(c.w - w) / 2, c.h - 16];
  svgEl('rect', { x, y, width: w, height: 8, rx: 2, fill: `url(#${id})` }, g);
  text(c, x - 6, y + 8, c.fmt(lo), g, { anchor: 'end', size: 11, fill: c.theme.muted });
  text(c, x + w + 6, y + 8, c.fmt(hi), g, { size: 11, fill: c.theme.muted });
  return 26;
}
