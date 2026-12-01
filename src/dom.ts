const NS = 'http://www.w3.org/2000/svg';
export type Attrs = Record<string, string | number | undefined>;

export function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, parent?: Element, text?: string): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined) e.setAttribute(k, String(attrs[k]));
  if (text !== undefined) e.textContent = text;
  parent?.appendChild(e);
  return e;
}

let canvas: CanvasRenderingContext2D | null | undefined;
/** Text width in pixels; estimated where there is no canvas (tests, server). */
export function textWidth(text: string, size: number, font: string): number {
  if (canvas === undefined) { try { canvas = document.createElement('canvas').getContext('2d'); } catch { canvas = null; } }
  if (!canvas) return text.length * size * 0.56;
  canvas.font = `${size}px ${font}`;
  return canvas.measureText(text).width;
}

/** Shortens `text` with an ellipsis so that it fits in `max` pixels. */
export function fit(text: string, max: number, size: number, font: string): string {
  if (textWidth(text, size, font) <= max) return text;
  let a = 0; let b = text.length;
  while (a < b) { const m = (a + b + 1) >> 1; if (textWidth(`${text.slice(0, m)}…`, size, font) <= max) a = m; else b = m - 1; }
  return `${text.slice(0, a)}…`;
}

export const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Web Animations when available; otherwise the final state is already drawn. */
export function animate(e: Element, frames: Keyframe[], duration: number, delay = 0, easing = 'cubic-bezier(.22,1,.36,1)'): void {
  if (typeof e.animate === 'function') e.animate(frames, { duration, delay, easing, fill: 'backwards' });
}

let uid = 0;
export const nextId = (): string => `nv${++uid}`;
