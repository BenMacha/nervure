import { hover, pointerAt, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';

/** A point placed on the drawing. */
export interface Dot<T> {
  x: number;
  y: number;
  r: number;
  color: string;
  alpha: number;
  item: T;
}

/** A canvas to draw on, or `null` where there is none (server, tests). */
export function canvas2d(): HTMLCanvasElement | null {
  try {
    const e = document.createElement('canvas');
    return e.getContext('2d') ? e : null;
  } catch {
    return null;
  }
}

const CELL = 24;

/**
 * Many points painted on one canvas, inside the SVG: axes, legend and labels stay SVG.
 * A grid of cells finds the point under the pointer; the tooltip and the click work as on SVG points.
 */
export function paintDots<T>(
  c: Ctx,
  canvas: HTMLCanvasElement,
  dots: Dot<T>[],
  box: { L: number; R: number; T: number; B: number },
  o: { tip: (d: Dot<T>) => void; click?: (d: Dot<T>) => void; label: string },
): void {
  const pad = Math.min(30, Math.max(2, ...dots.map((d) => d.r)) + 2);
  const x0 = box.L - pad;
  const y0 = box.T - pad;
  const w = Math.max(1, box.R - box.L + 2 * pad);
  const h = Math.max(1, box.B - box.T + 2 * pad);
  const holder = svgEl('foreignObject', { x: x0, y: y0, width: w, height: h, 'data-part': 'canvas' }, c.svg);
  const ratio = Math.min(3, Math.max(1, globalThis.devicePixelRatio ?? 1));
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  canvas.style.cssText = `display:block;width:${w}px;height:${h}px`;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', o.label);
  holder.appendChild(canvas);
  const g = canvas.getContext('2d')!;
  g.setTransform(ratio, 0, 0, ratio, -x0 * ratio, -y0 * ratio);

  // A canvas does not read CSS variables: they are read once from the page.
  const css = typeof getComputedStyle === 'function' ? getComputedStyle(c.root) : null;
  const real = (v: string) => {
    if (!v.startsWith('var(')) return v;
    const found = css?.getPropertyValue(v.slice(4, -1).split(',')[0].trim()).trim();
    if (found) return found;
    return c.theme.muted;
  };
  // One path for each colour: a hundred thousand points in a few calls.
  const batches = new Map<string, Dot<T>[]>();
  for (const d of dots) {
    const key = `${d.alpha} ${d.color}`;
    const list = batches.get(key);
    if (list) list.push(d);
    else batches.set(key, [d]);
  }
  for (const list of batches.values()) {
    const { color, alpha } = list[0];
    g.beginPath();
    for (const d of list) {
      g.moveTo(d.x + d.r, d.y);
      g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    }
    g.fillStyle = g.strokeStyle = real(color);
    g.globalAlpha = alpha;
    g.fill();
    g.globalAlpha = 0.8;
    g.stroke();
  }
  c.animate(holder, [{ opacity: 0 }, { opacity: 1 }], 500);

  const grid = new Map<number, Dot<T>[]>();
  const key = (gx: number, gy: number) => gx * 65536 + gy;
  for (const d of dots) {
    const k = key(Math.floor(d.x / CELL), Math.floor(d.y / CELL));
    const cell = grid.get(k);
    if (cell) cell.push(d);
    else grid.set(k, [d]);
  }
  const nearest = (px: number, py: number): Dot<T> | null => {
    const gx = Math.floor(px / CELL);
    const gy = Math.floor(py / CELL);
    let best: Dot<T> | null = null;
    let most = Infinity;
    for (let i = gx - 1; i <= gx + 1; i++)
      for (let j = gy - 1; j <= gy + 1; j++)
        for (const d of grid.get(key(i, j)) ?? []) {
          const far = Math.hypot(d.x - px, d.y - py);
          if (far <= Math.max(d.r, 4) + 6 && far < most) {
            most = far;
            best = d;
          }
        }
    return best;
  };

  // Above the canvas: the ring of the point under the pointer, and the zone that listens.
  const over = svgEl('g', { 'data-part': 'hover' }, c.svg);
  const ring = svgEl('circle', { r: 0, fill: 'none', stroke: c.theme.strong, 'stroke-width': 2 }, over);
  ring.style.visibility = 'hidden';
  const zone = svgEl('rect', { x: x0, y: y0, width: w, height: h, fill: 'transparent' }, over);
  let current: Dot<T> | null = null;
  const pick = (d: Dot<T> | null) => {
    current = d;
    ring.style.visibility = d ? '' : 'hidden';
    zone.style.cursor = d && o.click ? 'pointer' : '';
    if (!d) {
      c.hide();
      return;
    }
    for (const [k, v] of Object.entries({ cx: d.x, cy: d.y, r: d.r + 3 })) ring.setAttribute(k, String(v));
    o.tip(d);
  };
  hover(
    c,
    zone,
    (px, py) => {
      pick(nearest(px, py));
    },
    () => {
      ring.style.visibility = 'hidden';
    },
  );
  if (o.click) {
    const click = o.click;
    zone.addEventListener('click', (e) => {
      const d = nearest(...pointerAt(c, e)) ?? current;
      if (d) click(d);
    });
  }
}
