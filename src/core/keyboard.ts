import { said, type Ctx, type Mark } from './context.ts';
import { htmlEl, svgEl } from './dom.ts';
import type { Cell } from './registry.ts';

const SHAPES = new Set(['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line']);
const KEEP = [
  'd',
  'x',
  'y',
  'width',
  'height',
  'rx',
  'ry',
  'cx',
  'cy',
  'r',
  'points',
  'x1',
  'x2',
  'y1',
  'y2',
  'transform',
];
const HIDDEN =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap';

/** Middle of a shape, where its tooltip opens. */
const middle = (e: SVGElement | undefined): [number, number] => {
  try {
    const b = (e as SVGGraphicsElement).getBBox();
    return [b.x + b.width / 2, b.y + b.height / 2];
  } catch {
    return [0, 0];
  }
};

/** Rings a mark: a copy of its shape, or a circle where it is. */
export function ringAt(c: Ctx, m: Mark, part = 'guide'): Element | null {
  const halo = { fill: 'none', stroke: c.theme.halo, 'stroke-width': 5, 'pointer-events': 'none' };
  const pen = { ...halo, stroke: c.theme.strong, 'stroke-width': 2 };
  const { el } = m;
  let ring: Element | null = null;
  if (el && SHAPES.has(el.tagName.toLowerCase()) && el.parentNode) {
    ring = svgEl('g', { 'data-part': part });
    for (const look of [halo, pen]) {
      const copy = svgEl(el.tagName.toLowerCase() as 'path', look, ring);
      for (const name of KEEP) if (el.hasAttribute(name)) copy.setAttribute(name, el.getAttribute(name)!);
    }
    el.parentNode.insertBefore(ring, el.nextSibling);
  } else if (m.x !== undefined && m.y !== undefined) {
    ring = svgEl('g', { 'data-part': part }, c.svg);
    for (const look of [halo, pen]) svgEl('circle', { cx: m.x, cy: m.y, r: 7, ...look }, ring);
  }
  return ring;
}

/** Opens the tooltip of a mark. */
export function reveal(c: Ctx, m: Mark): void {
  if (m.show) m.show();
  else if (m.title !== undefined) {
    const [x, y] = m.x !== undefined && m.y !== undefined ? [m.x, m.y] : m.el ? middle(m.el) : [8, 8];
    c.tip(x, y, m.title, m.rows ?? [], m.point);
  }
}

/**
 * Reading with the keyboard: Tab reaches the chart, the arrows go from mark to mark (left and right
 * along a series, up and down between series), Home and End to the ends, Enter clicks, Escape leaves.
 * The mark gets a ring and its tooltip; a live region says it.
 */
export function readable(
  host: HTMLElement,
  svg: SVGSVGElement,
  now: () => { c: Ctx; marks: Mark[][] } | null,
  activate: (m: Mark, e: Event) => void,
) {
  const live = htmlEl('div', 'nervure-live', HIDDEN);
  live.setAttribute('aria-live', 'polite');
  host.appendChild(live);
  svg.setAttribute('tabindex', '0');
  let at: [number, number] | null = null;
  let ring: Element | null = null;
  const clear = (): void => {
    ring?.remove();
    ring = null;
  };

  const show = (say: boolean): void => {
    clear();
    const state = now();
    if (!state || !at) return;
    const { c, marks } = state;
    const g = Math.max(0, Math.min(marks.length - 1, at[0]));
    const i = Math.max(0, Math.min(marks[g].length - 1, at[1]));
    at = [g, i];
    const m = marks[g][i];
    c.hide();
    ring = ringAt(c, m);
    reveal(c, m);
    if (say) live.textContent = m.label;
  };
  const leave = (): void => {
    at = null;
    clear();
    now()?.c.hide();
  };

  svg.addEventListener('keydown', (e) => {
    const marks = now()?.marks;
    // keys of a focused button inside the chart are its own
    if (e.target !== svg || !marks?.length) return;
    const [g, i] = at ?? [0, -1];
    const last = (k: number) => (marks[Math.max(0, Math.min(marks.length - 1, k))]?.length ?? 1) - 1;
    const moves: Record<string, [number, number]> = {
      ArrowRight: [g, at ? i + 1 : 0],
      ArrowLeft: [g, at ? i - 1 : 0],
      ArrowDown: [g + (at ? 1 : 0), Math.max(0, i)],
      ArrowUp: [g - (at ? 1 : 0), Math.max(0, i)],
      Home: [g, 0],
      End: [g, last(g)],
    };
    if (e.key in moves) {
      e.preventDefault();
      at = moves[e.key];
      show(true);
    } else if ((e.key === 'Enter' || e.key === ' ') && at) {
      e.preventDefault();
      const m = marks[at[0]]?.[at[1]];
      if (m?.el) m.el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      else if (m) activate(m, e);
    } else if (e.key === 'Escape' && at) {
      leave();
      live.textContent = '';
    }
  });
  svg.addEventListener('blur', leave);

  return {
    /** After a drawing: the focused mark is shown again. */
    refresh(): void {
      ring = null;
      if (at && document.activeElement === svg) show(false);
    },
    remove(): void {
      live.remove();
    },
  };
}

/** Marks of a chart that has none of its own: the rows of its table, said one by one. */
export function tableMarks(rows: Cell[][], fmt: (v: number, series?: string) => string): Mark[] {
  const [head = [], ...body] = rows;
  return body.map((r) => {
    const title = String(r[0] ?? '');
    const cells = r.slice(1).map((v, j) => {
      const name = String(head[j + 1] ?? '');
      return { name, value: typeof v === 'number' ? fmt(v, name) : (v ?? '') };
    });
    return { title, rows: cells, label: said(title, cells) };
  });
}
