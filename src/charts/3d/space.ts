// What the charts of the 3D family share: the eye, the projection, the light, the solids and the turning view.
// Everything is drawn in SVG with an orthographic projection: far things are not smaller, so values stay comparable.
import { addMark, hover, said, text, type Ctx, type Point, type Row } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { labelStride } from '../../core/scale.ts';
import type { Base3D } from '../../specs/3d.ts';

export type Vec = [number, number, number];
/** A flat face of a solid, with the normal that points out of it. */
export interface Face {
  pts: Vec[];
  n: Vec;
}
export interface View3D {
  azimuth: number;
  elevation: number;
}
/** World box: `[x0, x1, y0, y1, z0, z1]`; `y` goes away from the eye, `z` up. */
export type Box = [number, number, number, number, number, number];
export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Camera {
  view: View3D;
  /** Pixels for one unit of the world. */
  k: number;
  at: (x: number, y: number, z: number) => [number, number];
  /** Larger is nearer to the eye. */
  depth: (x: number, y: number, z: number) => number;
  /** True when a face with this normal turns towards the eye. */
  facing: (n: Vec) => boolean;
  /** Light on a face, from -0.3 (in the shade) to 0.12 (in the light). */
  tone: (n: Vec) => number;
}

const RAD = Math.PI / 180;
export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const finite = (v: number | undefined, or: number): number => (v != null && Number.isFinite(v) ? v : or);

/** The view to draw: the one the reader turned to, else the spec's, else the chart's own. */
export function viewOf(c: Ctx, s: Base3D, azimuth: number, elevation: number, low = 5, high = 89): View3D {
  const turned = s.rotate ? c.view.rotate : null;
  const a = finite(turned?.[0], finite(s.view?.azimuth, azimuth));
  return {
    azimuth: ((a % 360) + 360) % 360,
    elevation: clamp(finite(turned?.[1], finite(s.view?.elevation, elevation)), low, high),
  };
}

/**
 * The eye looking at `box`, fitted inside `frame`. `stable` fits the box for any azimuth, so that the chart keeps
 * its size while it turns.
 */
export function camera(view: View3D, box: Box, frame: Frame, stable = false, round?: number): Camera {
  const [x0, x1, y0, y1, z0, z1] = box;
  const [cx, cy, cz] = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
  const a = view.azimuth * RAD;
  const e = view.elevation * RAD;
  const [ca, sa, ce, se] = [Math.cos(a), Math.sin(a), Math.cos(e), Math.sin(e)];
  const unit = (x: number, y: number, z: number): [number, number] => {
    const dx = x - cx;
    const dy = y - cy;
    return [dx * ca - dy * sa, -(z - cz) * ce - (dx * sa + dy * ca) * se];
  };
  let [minX, maxX, minY, maxY] = [Infinity, -Infinity, Infinity, -Infinity];
  if (stable) {
    // a round floor (a pie) turns inside its own circle
    const r = round ?? Math.hypot(x1 - x0, y1 - y0) / 2;
    const v = ((z1 - z0) / 2) * ce + r * se;
    [minX, maxX, minY, maxY] = [-r, r, -v, v];
  } else
    for (const x of [x0, x1])
      for (const y of [y0, y1])
        for (const z of [z0, z1]) {
          const [u, v] = unit(x, y, z);
          minX = Math.min(minX, u);
          maxX = Math.max(maxX, u);
          minY = Math.min(minY, v);
          maxY = Math.max(maxY, v);
        }
  const k = Math.max(
    1e-6,
    Math.min(Math.max(1, frame.w) / Math.max(1e-9, maxX - minX), Math.max(1, frame.h) / Math.max(1e-9, maxY - minY)),
  );
  const ox = frame.x + frame.w / 2 - (k * (minX + maxX)) / 2;
  const oy = frame.y + frame.h / 2 - (k * (minY + maxY)) / 2;
  // the light comes from above, a little in front and to the right of the eye
  const L = Math.hypot(0.25, 0.6, 1);
  return {
    view,
    k,
    at: (x, y, z) => {
      const [u, v] = unit(x, y, z);
      return [ox + k * u, oy + k * v];
    },
    depth: (x, y, z) => -((x - cx) * sa + (y - cy) * ca) * ce + (z - cz) * se,
    facing: (n) => -(n[0] * sa + n[1] * ca) * ce + n[2] * se > 1e-9,
    tone: (n) => {
      const rx = n[0] * ca - n[1] * sa;
      const ry = n[0] * sa + n[1] * ca;
      return -0.3 + 0.5 * Math.max(0, (0.25 * rx - 0.6 * ry + n[2]) / L);
    },
  };
}

/** A colour in the light (`t` > 0, towards white) or in the shade (towards black); other colours stay as given. */
export function shade(color: string, t: number): string {
  const rgb = rgbOf(color);
  if (!rgb) return color;
  const to = t > 0 ? 255 : 0;
  const k = Math.min(1, Math.abs(t));
  return `#${rgb
    .map((v) =>
      Math.round(v + (to - v) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}
export function rgbOf(color: string): [number, number, number] | null {
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(color.trim());
  if (hex) {
    const h = hex[1].length <= 4 ? hex[1].replace(/./g, (d) => d + d) : hex[1];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
  }
  const fn = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(color.trim());
  return fn
    ? ([fn[1], fn[2], fn[3]].map((v) => clamp(Math.round(Number(v)), 0, 255)) as [number, number, number])
    : null;
}
/** A colour between the colours of a ramp, `t` from 0 to 1. */
export function ramp(colors: string[], t: number): string {
  const list = colors.map(rgbOf);
  if (list.some((x) => !x) || list.length < 2)
    return colors[Math.round(clamp(t, 0, 1) * (colors.length - 1))] ?? '#888';
  const p = clamp(t, 0, 1) * (list.length - 1);
  const i = Math.min(list.length - 2, Math.floor(p));
  const f = p - i;
  const [a, b] = [list[i]!, list[i + 1]!];
  return `#${a
    .map((v, j) =>
      Math.round(v + (b[j] - v) * f)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

const xy = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
/** Path of a polygon of the screen. */
export const outline = (pts: [number, number][]): string => `M${pts.map(xy).join('L')}Z`;
export const line = (pts: [number, number][]): string => `M${pts.map(xy).join('L')}`;

/** Normal of a flat polygon (Newell), of length 1. */
export function normalOf(pts: Vec[]): Vec {
  let [x, y, z] = [0, 0, 0];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    x += (p[1] - q[1]) * (p[2] + q[2]);
    y += (p[2] - q[2]) * (p[0] + q[0]);
    z += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}
export const middle = (pts: Vec[]): Vec => {
  const m: Vec = [0, 0, 0];
  for (const p of pts) for (let i = 0; i < 3; i++) m[i] += p[i] / pts.length;
  return m;
};

/** Corners of a rectangle of the floor, turning anticlockwise seen from above. */
export const rect = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
/** A circle of the floor as a polygon of `n` sides, anticlockwise. */
export const circle = (x: number, y: number, r: number, n = 28): [number, number][] =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i / n) * 2 * Math.PI),
    y + r * Math.sin((i / n) * 2 * Math.PI),
  ]);

/**
 * A solid raised from a polygon of the floor (anticlockwise) between `z0` and `z1`. Its top is the polygon shrunk
 * by `top` towards its middle: 1 for a prism or a cylinder, 0 for a pyramid or a cone.
 */
export function prism(base: [number, number][], z0: number, z1: number, top = 1, bottom = 1): Face[] {
  const n = base.length;
  const [mx, my] = base.reduce(([a, b], [x, y]) => [a + x / n, b + y / n], [0, 0]);
  const at = (p: [number, number], k: number, z: number): Vec => [mx + (p[0] - mx) * k, my + (p[1] - my) * k, z];
  const faces: Face[] = [];
  const add = (pts: Vec[]) => faces.push({ pts, n: normalOf(pts) });
  if (bottom > 1e-6) add(base.map((p) => at(p, bottom, z0)).reverse());
  base.forEach((p, i) => {
    const q = base[(i + 1) % n];
    const pts = [at(p, bottom, z0), at(q, bottom, z0), at(q, top, z1), at(p, top, z1)];
    add(bottom <= 1e-6 ? pts.slice(1) : top <= 1e-6 ? pts.slice(0, 3) : pts);
  });
  if (top > 1e-6) add(base.map((p) => at(p, top, z1)));
  return faces;
}

/** Draws the faces turned towards the eye, each in the light it gets. */
export function paint(
  cam: Camera,
  faces: Face[],
  color: string,
  parent: Element,
  attrs: Record<string, string | number | undefined> = {},
): SVGPathElement[] {
  const out: SVGPathElement[] = [];
  for (const f of faces) {
    if (!cam.facing(f.n)) continue;
    const fill = shade(color, cam.tone(f.n));
    out.push(
      svgEl(
        'path',
        {
          d: outline(f.pts.map((p) => cam.at(...p))),
          fill,
          stroke: fill,
          'stroke-width': 0.6,
          'stroke-linejoin': 'round',
          ...attrs,
        },
        parent,
      ),
    );
  }
  return out;
}

export interface Info {
  series?: string;
  label: string;
  value?: number;
  index: number;
  color?: string;
  item?: unknown;
  title: string;
  rows: Row[];
  /** Where the tooltip opens and the keyboard ring is drawn. */
  x: number;
  y: number;
}
/** A mark read with the keyboard and the pointer; `also` are other shapes of the same mark. */
export function mark(c: Ctx, el: SVGElement, m: Info, group = 0, also: Element[] = []): void {
  const point: Point = {
    series: m.series,
    label: m.label,
    value: m.value,
    index: m.index,
    color: m.color,
    item: m.item,
  };
  addMark(c, { el, point, title: m.title, rows: m.rows, label: said(m.title, m.rows), x: m.x, y: m.y }, group);
  for (const e of [el, ...also]) {
    if (e !== el) c.bind(e, point, m.title, m.rows);
    hover(
      c,
      e,
      (x, y) => {
        el.setAttribute('opacity', '0.85');
        c.tip(x, y, m.title, m.rows, point);
      },
      () => el.removeAttribute('opacity'),
    );
  }
}

const later = (f: () => void): number =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : (f(), 0);

/**
 * With `rotate: true`, a drag turns the view, and so do the arrow keys on the turn button (Enter or Home: back to
 * the first view). Each step draws the chart again from the new eye: nothing is a CSS transform.
 */
export function turnable(c: Ctx, s: Base3D, v: View3D, low = 5, high = 89): void {
  if (!s.rotate) return;
  const set = (a: number, e: number): void => {
    c.view.rotate = [((a % 360) + 360) % 360, clamp(e, low, high)];
    c.hide();
    c.redraw();
  };
  const refocus = (): void => {
    const b = c.root.querySelector<SVGElement>('[data-part="turn"]');
    b?.focus();
  };
  c.svg.style.cursor = 'grab';
  c.root.style.touchAction = 'pinch-zoom';
  // a drag turns the chart, it selects no text
  c.root.style.userSelect = 'none';
  c.svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || (e.target as Element).closest('[data-part="legend"],[data-part="turn"]')) return;
    e.preventDefault();
    let [x, y] = [e.clientX, e.clientY];
    let [a, el] = [v.azimuth, v.elevation];
    let moved = false;
    let frame = 0;
    const move = (m: PointerEvent): void => {
      const [dx, dy] = [m.clientX - x, m.clientY - y];
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      [x, y] = [m.clientX, m.clientY];
      a -= dx * 0.5;
      el = clamp(el + dy * 0.4, low, high);
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
      frame = later(() => {
        set(a, el);
      });
    };
    const up = (): void => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      // the click that ends a drag is not a click on a mark
      if (moved)
        c.root.addEventListener(
          'click',
          (k) => {
            k.stopPropagation();
          },
          { capture: true, once: true },
        );
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  });
  if (c.w < 150 || c.h < 90) return;
  const b = svgEl('g', { 'data-part': 'turn', transform: `translate(${c.w - 28} 2)` }, c.svg);
  svgEl('rect', { width: 26, height: 26, rx: 6, fill: c.theme.surface, stroke: c.theme.grid }, b);
  svgEl(
    'path',
    {
      d: 'M7 15a6.5 4 0 1 0 6.5-4M13.5 8.5l2.5 2.5-2.8 2',
      fill: 'none',
      stroke: c.theme.strong,
      'stroke-width': 1.6,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    },
    b,
  );
  svgEl('title', {}, b, 'Turn the view');
  b.style.cursor = 'pointer';
  b.setAttribute('tabindex', '0');
  b.setAttribute('role', 'button');
  b.setAttribute(
    'aria-label',
    `Turn the view with the arrow keys, Enter goes back to the first view. Now ${Math.round(v.azimuth)}° around, ${Math.round(v.elevation)}° high`,
  );
  const reset = (): void => {
    c.view.rotate = null;
    c.hide();
    c.redraw();
    refocus();
  };
  b.addEventListener('click', reset);
  b.addEventListener('keydown', (k) => {
    const step: Record<string, [number, number]> = {
      ArrowLeft: [15, 0],
      ArrowRight: [-15, 0],
      ArrowUp: [0, 5],
      ArrowDown: [0, -5],
    };
    if (k.key in step) {
      k.preventDefault();
      k.stopPropagation();
      set(v.azimuth + step[k.key][0], v.elevation + step[k.key][1]);
      refocus();
    } else if (k.key === 'Enter' || k.key === ' ' || k.key === 'Home') {
      k.preventDefault();
      k.stopPropagation();
      reset();
    }
  });
}

/** Enough room for a legend: on a tiny chart the drawing keeps it all, and the tooltips name the series. */
export const roomy = (c: Ctx): boolean => c.w >= 150 && c.h >= 110;

/** Room left for the drawing once the legend is drawn. */
export const frameOf = (c: Ctx, bottom: number, pad = 6): Frame => ({
  x: pad,
  y: pad,
  w: Math.max(1, c.w - 2 * pad),
  h: Math.max(1, c.h - bottom - 2 * pad),
});

export interface Tick {
  /** Height in the world. */
  z: number;
  label: string;
}
/**
 * The floor and the two walls at the back of a box, with lines at each tick and their labels on the left; the
 * names of the columns along the front edge of the floor, those of the rows along its side edge.
 */
export function walls(
  c: Ctx,
  cam: Camera,
  box: Box,
  o: {
    ticks?: Tick[];
    columns?: { at: number; label: string }[];
    rows?: { at: number; label: string }[];
    titles?: { x?: string; y?: string; z?: string };
    floorLines?: { xs?: number[]; ys?: number[] };
  } = {},
): SVGGElement {
  const [x0, x1, y0, y1, z0, z1] = box;
  const g = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const pen = { stroke: c.theme.grid, fill: 'none', 'stroke-width': 1 };
  const plane = { fill: c.theme.grid, 'fill-opacity': 0.28, stroke: c.theme.grid };
  const poly = (pts: Vec[], attrs: Record<string, string | number>) =>
    svgEl('path', { d: outline(pts.map((p) => cam.at(...p))), ...attrs }, g);
  const seg = (a: Vec, b: Vec) => svgEl('path', { d: line([cam.at(...a), cam.at(...b)]), ...pen }, g);
  // a wall is at the back when its face inside the box turns to the eye
  const back = {
    x0: cam.facing([1, 0, 0]),
    x1: cam.facing([-1, 0, 0]),
    y0: cam.facing([0, 1, 0]),
    y1: cam.facing([0, -1, 0]),
  };
  const below = !cam.facing([0, 0, 1]);
  poly(
    [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
    ],
    { ...plane, 'fill-opacity': below ? 0.12 : 0.4 },
  );
  for (const x of o.floorLines?.xs ?? []) seg([x, y0, z0], [x, y1, z0]);
  for (const y of o.floorLines?.ys ?? []) seg([x0, y, z0], [x1, y, z0]);
  const wallsAt: [boolean, Vec[]][] = [
    [
      back.x0,
      [
        [x0, y0, z0],
        [x0, y1, z0],
        [x0, y1, z1],
        [x0, y0, z1],
      ],
    ],
    [
      back.x1,
      [
        [x1, y0, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x1, y0, z1],
      ],
    ],
    [
      back.y0,
      [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y0, z1],
        [x0, y0, z1],
      ],
    ],
    [
      back.y1,
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
    ],
  ];
  const ticks = o.ticks ?? [];
  for (const [shown, pts] of wallsAt) {
    if (!shown) continue;
    poly(pts, { ...plane, 'fill-opacity': 0.14 });
    for (const t of ticks) seg([pts[0][0], pts[0][1], t.z], [pts[1][0], pts[1][1], t.z]);
  }
  const F = c.theme.font;
  const small = cam.k > 0 && c.w >= 150 && c.h >= 90;
  if (!small) return g;
  // tick labels on the vertical edge at the left of the back walls
  const corners: [number, number][] = [];
  if (back.x0) corners.push([x0, back.y0 ? y1 : y0]);
  if (back.x1) corners.push([x1, back.y0 ? y1 : y0]);
  if (back.y0) corners.push([back.x0 ? x1 : x0, y0]);
  if (back.y1) corners.push([back.x0 ? x1 : x0, y1]);
  const edge = corners.sort((a, b) => cam.at(a[0], a[1], z0)[0] - cam.at(b[0], b[1], z0)[0])[0];
  if (edge && ticks.length > 1) {
    const [ex, ey] = edge;
    const span = Math.abs(cam.at(ex, ey, ticks[0].z)[1] - cam.at(ex, ey, ticks[ticks.length - 1].z)[1]);
    const every = labelStride(ticks.length, span, 14);
    ticks.forEach((t, i) => {
      // the lowest one would touch the names of the rows
      if (i % every || (i === 0 && o.rows?.length)) return;
      const [px, py] = cam.at(ex, ey, t.z);
      text(c, px - 6, py + 4, t.label, g, { anchor: 'end', size: 11, fill: c.theme.muted });
    });
    if (o.titles?.z) {
      const [px, py] = cam.at(ex, ey, z1);
      const wide = textWidth(o.titles.z, 11, F);
      text(c, Math.max(wide + 2, px - 6), py - 8, o.titles.z, g, {
        anchor: 'end',
        size: 11,
        fill: c.theme.label,
        weight: 600,
      });
    }
  }
  // the edges of the floor nearest to the eye carry the names
  const frontY = back.y0 ? y1 : y0;
  const outY = frontY === y1 ? 1 : -1;
  const frontX = back.x0 ? x1 : x0;
  const outX = frontX === x1 ? 1 : -1;
  const named = (
    list: { at: number; label: string }[],
    place: (at: number, out: number) => Vec,
    title: string | undefined,
  ) => {
    if (!list.length) return;
    const pts = list.map((p) => cam.at(...place(p.at, 0)));
    const gap = pts.length > 1 ? Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) : Number.POSITIVE_INFINITY;
    const longest = Math.max(...list.map((p) => textWidth(p.label, 11, F)));
    const every = labelStride(list.length, gap * list.length, Math.min(longest, 70) + 8);
    const out = 14 / cam.k;
    list.forEach((p, i) => {
      if (i % every) return;
      const [px, py] = cam.at(...place(p.at, out));
      const [fx, fy] = cam.at(...place(p.at, 0));
      const anchor = Math.abs(px - fx) < Math.abs(py - fy) ? 'middle' : px < fx ? 'end' : 'start';
      text(c, px, py + 4, fit(p.label, 70, 11, F), g, { anchor, size: 11 });
    });
    if (title) {
      // in the middle of the edge, beyond the names
      const mid = (list[0].at + list[list.length - 1].at) / 2;
      const [px, py] = cam.at(...place(mid, out * 2.9));
      const [fx, fy] = cam.at(...place(mid, 0));
      const anchor = Math.abs(px - fx) < Math.abs(py - fy) ? 'middle' : px < fx ? 'end' : 'start';
      // kept inside the drawing
      const wide = textWidth(title, 11, F);
      const lo = anchor === 'end' ? wide + 2 : anchor === 'middle' ? wide / 2 + 2 : 2;
      const hi = c.w - 2 - (anchor === 'start' ? wide : anchor === 'middle' ? wide / 2 : 0);
      text(c, clamp(px, lo, Math.max(lo, hi)), py + 8, title, g, {
        anchor,
        size: 11,
        weight: 600,
        fill: c.theme.label,
      });
    }
  };
  named(o.columns ?? [], (at, out) => [at, frontY + outY * out, z0], o.titles?.x);
  named(o.rows ?? [], (at, out) => [frontX + outX * out, at, z0], o.titles?.y);
  return g;
}

/** A dash in the middle: nothing to draw. */
export function nothing(c: Ctx): void {
  text(c, c.w / 2, c.h / 2, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
}

/** Names on the right of the drawing, each with a line to its point, pushed apart so that none covers another. */
export function sideLabels(
  c: Ctx,
  labels: { x: number; y: number; text: string }[],
  at: number,
  room: number,
  bottom = c.h,
): void {
  if (!labels.length) return;
  const g = svgEl('g', { 'data-part': 'labels' }, c.svg);
  const sorted = [...labels].sort((a, b) => a.y - b.y);
  let last = -Infinity;
  const ys = sorted.map((l) => (last = Math.max(l.y, last + 15)));
  const over = Math.max(0, (ys.at(-1) ?? 0) - (bottom - 8));
  sorted.forEach((l, k) => {
    const y = Math.max(8, ys[k] - over);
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

/** Boxes on a floor that do not overlap, from the farthest to the nearest: the gap between two boxes tells which is behind. */
export function behind<T extends { x0: number; x1: number; y0: number; y1: number }>(cam: Camera, boxes: T[]): T[] {
  const a = cam.view.azimuth * (Math.PI / 180);
  // how much nearer the eye a step along x, or along y, goes
  const [gx, gy] = [-Math.sin(a), -Math.cos(a)];
  const before = (p: T, q: T): number => {
    const sx = p.x1 <= q.x0 + 1e-9 ? q.x0 - p.x1 : q.x1 <= p.x0 + 1e-9 ? -(p.x0 - q.x1) : 0;
    const sy = p.y1 <= q.y0 + 1e-9 ? q.y0 - p.y1 : q.y1 <= p.y0 + 1e-9 ? -(p.y0 - q.y1) : 0;
    const dx = p.x1 <= q.x0 + 1e-9 ? 1 : q.x1 <= p.x0 + 1e-9 ? -1 : 0;
    const dy = p.y1 <= q.y0 + 1e-9 ? 1 : q.y1 <= p.y0 + 1e-9 ? -1 : 0;
    // the axis on which they are apart and that matters most to the eye
    const ux = Math.abs(dx) * (Math.abs(gx) + 1e-6) * (1 + Math.abs(sx));
    const uy = Math.abs(dy) * (Math.abs(gy) + 1e-6) * (1 + Math.abs(sy));
    if (!dx && !dy) return 0;
    // positive: p is farther, it is drawn first
    return ux >= uy ? Math.sign(dx * gx) : Math.sign(dy * gy);
  };
  // a pass of insertion: each box goes after all those it must cover
  const order: T[] = [];
  const left = [...boxes].sort(
    (p, q) => cam.depth((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, 0) - cam.depth((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, 0),
  );
  while (left.length) {
    // the first box that no other remaining box must be drawn before
    let pick = left.findIndex((p) => !left.some((q) => q !== p && before(q, p) > 0));
    if (pick < 0) pick = 0;
    order.push(left.splice(pick, 1)[0]);
  }
  return order;
}

/** A pale version of a colour for the low end of a scale: towards white in a light theme, towards the ground in a dark one. */
export function faint(c: Ctx, color: string, k = 0.82): string {
  const ground = rgbOf(c.theme.surface);
  const dark = !!ground && ground[0] + ground[1] + ground[2] < 384;
  return shade(color, dark ? -k * 0.75 : k);
}
