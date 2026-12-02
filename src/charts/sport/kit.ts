import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { Side } from '../../specs/sport.ts';
import { grow, tips } from '../shared.ts';

/** Drawing helpers shared by the sport charts. */
export const GRASS = ['#2f8f5b', '#2a8353'];
export const LINE = { fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.8, 'stroke-width': 1.5 };
export const MEDAL = ['#e0a92e', '#9aa5ad', '#b9773f'];
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, Number.isFinite(v) ? v : a));
export const sum = (list: number[]): number => list.reduce((t, v) => t + (Number.isFinite(v) ? v : 0), 0);

/** The largest box of a ratio (width / height) inside an area, centred. */
export function box(w: number, h: number, ratio: number, x0 = 0, y0 = 0) {
  const bw = Math.max(1, Math.min(w, h * ratio));
  const bh = bw / ratio;
  return { x: x0 + (w - bw) / 2, y: y0 + Math.max(0, (h - bh) / 2), w: bw, h: bh };
}

/** A colour between two hex colours. */
export function mix(a: string, b: string, t: number): string {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [p, q] = [rgb(a), rgb(b)];
  return `#${p
    .map((v, i) =>
      Math.round(v + (q[i] - v) * clamp(t, 0, 1))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

/** Seconds as 4:12, 1:02:31, or 52.31 with decimals. */
export function clock(t: number, decimals = 0): string {
  if (!Number.isFinite(t)) return '';
  const p = 10 ** decimals;
  const r = Math.round(Math.abs(t) * p) / p;
  const h = Math.floor(r / 3600);
  const m = Math.floor((r % 3600) / 60);
  const s = (r - h * 3600 - m * 60).toFixed(decimals).padStart(decimals ? decimals + 3 : 2, '0');
  const out = h ? `${h}:${String(m).padStart(2, '0')}:${s}` : m || !decimals ? `${m}:${s}` : r.toFixed(decimals);
  return `${t < 0 ? '−' : ''}${out}`;
}

/** Grows a mark from its own place. */
export const pop = (c: Ctx, e: SVGElement, x: number, y: number, delay = 0): void => {
  grow(c, e, x, y, '', delay, 450);
};

/** A ball: white, with a dark patch. */
export function ball(parent: Element, x: number, y: number, r: number): SVGGElement {
  const g = svgEl('g', { transform: `translate(${x} ${y})`, 'data-icon': 'ball' }, parent);
  svgEl('circle', { r, fill: '#ffffff', stroke: '#111827', 'stroke-width': Math.max(0.8, r * 0.16) }, g);
  const k = r * 0.42;
  const pts = Array.from({ length: 5 }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return `${(Math.cos(a) * k).toFixed(2)} ${(Math.sin(a) * k).toFixed(2)}`;
  });
  svgEl('path', { d: `M${pts.join('L')}Z`, fill: '#111827' }, g);
  return g;
}

/** A referee's card. */
export const card = (parent: Element, x: number, y: number, h: number, color: string): SVGRectElement =>
  svgEl('rect', { x: x - h * 0.36, y: y - h / 2, width: h * 0.72, height: h, rx: h * 0.12, fill: color }, parent);

/** Two names face to face at the top, with their colours, and a text between them. */
export function versus(c: Ctx, parent: Element, sides: Side[], colors: string[], y: number, middle = ''): void {
  const F = c.theme.font;
  const room = c.w / 2 - (middle ? 34 : 12);
  sides.slice(0, 2).forEach((t, i) => {
    const x = i ? c.w - 6 : 6;
    svgEl('rect', { x: i ? x - 10 : x, y: y - 10, width: 10, height: 10, rx: 2, fill: colors[i] }, parent);
    text(c, i ? x - 15 : x + 15, y, fit(t.name, room - 18, 13, F), parent, {
      anchor: i ? 'end' : 'start',
      size: 13,
      weight: 700,
      fill: c.theme.strong,
    });
  });
  if (middle)
    text(c, c.w / 2, y + 1, middle, parent, { anchor: 'middle', size: 15, weight: 800, fill: c.theme.strong });
}

/** Half a football pitch, standing, the goal at the top. Returns where a point in metres falls. */
export function halfPitch(c: Ctx, x: number, y: number, w: number) {
  const k = w / 68;
  const h = 52.5 * k;
  const g = svgEl('g', { 'data-part': 'ground' }, c.svg);
  svgEl('rect', { x, y: y - 3 * k, width: w, height: 3 * k, fill: GRASS[1] }, g);
  Array.from({ length: 7 }, (_, i) =>
    svgEl('rect', { x, y: y + (i * h) / 7, width: w, height: h / 7 + 0.5, fill: GRASS[i % 2] }, g),
  );
  const at = (mx: number, my: number): [number, number] => [x + mx * k, y + my * k];
  const rect = (mx: number, my: number, mw: number, mh: number) =>
    svgEl('rect', { x: at(mx, my)[0], y: at(mx, my)[1], width: mw * k, height: mh * k, ...LINE }, g);
  rect(0, 0, 68, 52.5);
  rect(13.84, 0, 40.32, 16.5);
  rect(24.84, 0, 18.32, 5.5);
  svgEl('rect', { x: at(30.34, 0)[0], y: y - 2 * k, width: 7.32 * k, height: 2 * k, ...LINE }, g);
  svgEl('circle', { cx: at(34, 11)[0], cy: at(34, 11)[1], r: Math.max(1, k * 0.35), fill: '#ffffff' }, g);
  const r = 9.15 * k;
  // The arc of the penalty area, outside the box: 16.5 m − 11 m = 5.5 m below the spot.
  const dx = Math.sqrt(9.15 ** 2 - 5.5 ** 2) * k;
  const [sx, sy] = at(34, 16.5);
  svgEl('path', { d: `M${sx - dx} ${sy}A${r} ${r} 0 0 0 ${sx + dx} ${sy}`, ...LINE }, g);
  const [cx, cy] = at(34, 52.5);
  svgEl('path', { d: `M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}`, ...LINE }, g);
  return { at, k, h, g };
}

export interface FaceRow {
  name: string;
  values: [number, number];
  /** The figures as written. */
  shown: [string, string];
  /** The side that does better, or -1. */
  best: number;
}
/** Figures of two sides, row by row: the name in the middle, a bar from the middle toward each side. */
export function faceRows(
  c: Ctx,
  parent: Element,
  rows: FaceRow[],
  sides: { names: string[]; colors: string[] },
  top: number,
  bottom: number,
): void {
  const { names, colors } = sides;
  const n = rows.length;
  if (!n || bottom - top < 16) return;
  const step = Math.min(46, (bottom - top) / n);
  const half = c.w / 2 - 8;
  const size = Math.max(9, Math.min(12, step * 0.34));
  rows.forEach((d, i) => {
    const y = top + i * step;
    const e = svgEl('g', { 'data-series': d.name }, parent);
    const bar = step >= 24;
    const ty = y + (bar ? step * 0.42 : step * 0.66);
    text(c, c.w / 2, ty, fit(d.name, c.w - 110, size, c.theme.font), e, {
      anchor: 'middle',
      size,
      fill: c.theme.muted,
    });
    const all = Math.abs(d.values[0]) + Math.abs(d.values[1]) || 1;
    [0, 1].forEach((k) => {
      text(c, k ? c.w - 8 : 8, ty, d.shown[k], e, {
        anchor: k ? 'end' : 'start',
        size: size + 1,
        weight: 700,
        fill: d.best === k ? c.theme.strong : c.theme.label,
      });
      if (!bar) return;
      const w = (Math.abs(d.values[k]) / all) * half;
      const h = Math.min(7, step * 0.18);
      const b = svgEl(
        'rect',
        {
          x: k ? c.w / 2 + 1 : c.w / 2 - 1 - w,
          y: y + step * 0.62,
          width: Math.max(0, w),
          height: h,
          rx: h / 2,
          fill: colors[k],
          'fill-opacity': d.best === k || d.best < 0 ? 1 : 0.45,
        },
        e,
      );
      grow(c, b, c.w / 2, 0, 'X', 150 + i * 70, 700);
    });
    tips(
      c,
      e,
      d.name,
      d.shown.map((v, k) => ({ color: colors[k], name: names[k], value: v })),
    );
  });
}
