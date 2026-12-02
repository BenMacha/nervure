import { clickable, text, type Ctx } from './context.ts';
import { svgEl } from './dom.ts';

export interface Pan {
  k: number;
  x: number;
  y: number;
}
const MOST = 12;
const keep = (p: Pan, w: number, h: number): void => {
  // The drawing never leaves the frame.
  p.x = Math.min(0, Math.max(w * (1 - p.k), p.x));
  p.y = Math.min(0, Math.max(h * (1 - p.k), p.y));
};

/** Looks closer at a point, which stays under the pointer. */
export function zoomAt(p: Pan, factor: number, px: number, py: number, w: number, h: number): void {
  const k = Math.max(1, Math.min(MOST, p.k * factor));
  p.x = px - ((px - p.x) * k) / p.k;
  p.y = py - ((py - p.y) * k) / p.k;
  p.k = k;
  keep(p, w, h);
}

/**
 * Zoom and drag for any chart: buttons, ctrl + wheel, two fingers, drag once closer, double click to come back.
 * The plain wheel keeps scrolling the page. Returns how to detach.
 */
export function makeZoomable(c: Ctx, chart: SVGGElement): () => void {
  const p = c.view.pan;
  const { root, w, h, top, left } = c;
  const apply = (): void => {
    chart.setAttribute('transform', `translate(${p.x + left} ${p.y + top}) scale(${p.k})`);
    root.style.cursor = p.k > 1 ? 'grab' : '';
    root.style.touchAction = p.k > 1 ? 'none' : 'pan-x pan-y';
    root.style.overflow = p.k > 1 ? 'hidden' : 'visible';
    c.hide();
  };
  const at = (e: { clientX: number; clientY: number }): [number, number] => {
    const b = root.getBoundingClientRect();
    return [e.clientX - b.left - left, e.clientY - b.top - top];
  };
  const by = (factor: number, x = w / 2, y = h / 2): void => {
    zoomAt(p, factor, x, y, w, h);
    apply();
  };
  const reset = (): void => {
    Object.assign(p, { k: 1, x: 0, y: 0 });
    apply();
  };
  const controls = svgEl('g', { 'data-part': 'controls' }, root);
  const buttons: [string, string, () => void][] = [
    ['+', 'Zoom in', () => by(1.5)],
    ['−', 'Zoom out', () => by(1 / 1.5)],
    ['↺', 'Reset', reset],
  ];
  buttons.forEach(([sign, label, action], i) => {
    const b = svgEl('g', { transform: `translate(${left + w - 28} ${top + h - 88 + i * 29})` }, controls);
    svgEl(
      'rect',
      { width: 25, height: 25, rx: 6, fill: c.theme.surface, 'fill-opacity': 0.9, stroke: c.theme.grid },
      b,
    );
    text(c, 12.5, 17, sign, b, { anchor: 'middle', size: 14, fill: c.theme.strong });
    clickable(b, label, action);
  });

  const fingers = new Map<number, { clientX: number; clientY: number }>();
  let gap = 0;
  const spread = (): number => {
    const [a, b] = [...fingers.values()];
    return a && b ? Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) : 0;
  };
  const onWheel = (e: WheelEvent): void => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    by(e.deltaY < 0 ? 1.2 : 1 / 1.2, ...at(e));
  };
  const onDown = (e: PointerEvent): void => {
    if (controls.contains(e.target as Node)) return;
    fingers.set(e.pointerId, e);
    gap = spread();
  };
  const onMove = (e: PointerEvent): void => {
    const last = fingers.get(e.pointerId);
    if (!last) return;
    fingers.set(e.pointerId, e);
    if (fingers.size === 2) {
      const now = spread();
      const [a, b] = [...fingers.values()];
      if (gap > 0) by(now / gap, ...at({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }));
      gap = now;
      return;
    }
    if (p.k === 1) return;
    p.x += e.clientX - last.clientX;
    p.y += e.clientY - last.clientY;
    keep(p, w, h);
    apply();
  };
  const onUp = (e: PointerEvent): void => {
    fingers.delete(e.pointerId);
    gap = 0;
  };
  root.addEventListener('wheel', onWheel, { passive: false });
  root.addEventListener('pointerdown', onDown);
  root.addEventListener('dblclick', reset);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  apply();
  return () => {
    root.removeEventListener('wheel', onWheel);
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('dblclick', reset);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    root.style.cursor = '';
    root.style.touchAction = '';
    root.style.overflow = 'visible';
  };
}
