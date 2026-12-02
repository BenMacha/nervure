import type { Animate } from './animation.ts';
import type { Pan } from './zoom.ts';
import { fit, nextId, svgEl, textWidth } from './dom.ts';
import { marker } from './marker.ts';
import type {
  AnimationOptions,
  Annotation,
  Area,
  LegendItem,
  LegendOptions,
  PointShape,
  ReferenceLine,
  Theme,
} from '../types.ts';

export const SIZE = 12;

export interface Row {
  color?: string;
  name: string;
  value?: string;
}
/** What two linked charts share: a category name, or an x value (a date, a number). */
export type SyncKey = string | number;
/** What a mark stands for (a `ChartPoint` without what the engine adds). */
export interface Point {
  series?: string;
  stack?: string;
  segment?: string;
  label: string;
  value?: number;
  index: number;
  item?: unknown;
  color?: string;
}
/** A mark read with the keyboard. */
export interface Mark {
  /** What it stands for, for `onClick` and `showTooltip`. */
  point?: Point;
  /** Said by screen readers: `Series, category: value`. */
  label: string;
  /** The shape: it gets the focus ring, and Enter clicks it. */
  el?: SVGElement;
  /** Where the tooltip opens (and the ring, without a shape). */
  x?: number;
  y?: number;
  title?: string;
  rows?: Row[];
  /** Shows the mark another way than the tooltip (a crosshair). */
  show?: () => void;
}
/** What a chart type receives to draw itself. */
export interface Ctx {
  svg: SVGGElement;
  root: SVGSVGElement;
  top: number;
  /** Room taken on the left of the drawing (a legend on the left). */
  left: number;
  w: number;
  h: number;
  theme: Theme;
  locale?: string;
  /** False when the drawing must appear at once. */
  anim: boolean;
  animate: Animate;
  /** The animation options of the caller, while the chart moves (`line`, `loop`). */
  motion?: AnimationOptions | null;
  /** Movement that never ends. */
  loop: (e: Element, frames: Keyframe[], duration: number) => void;
  fmt: (v: number, series?: string) => string;
  /** Counts from one figure to another while the chart moves; writes the last one at once otherwise. */
  count: (
    from: number,
    to: number,
    write: (value: number) => void,
    options?: { duration?: number; linear?: boolean },
  ) => void;
  /** Shows the tooltip at a point of the drawing; `point` tells what it is about. */
  tip: (x: number, y: number, title: string, rows: Row[], point?: Point) => void;
  hide: () => void;
  /** Ties a shape to what it stands for: a click on it calls `onClick`. */
  bind: (e: Element, point: Point, title?: string, rows?: Row[]) => void;
  /** Where the data is drawn, and the hole of a round chart: for plugins. */
  area?: Area;
  hole?: { x: number; y: number; r: number };
  /** Legend options of the spec; `side` is the width of a column on the left or right. */
  legendAt?: LegendOptions & { side?: number };
  /** Names drawn in the legend, for `legendItems()`. */
  legendItems: LegendItem[];
  /** Colour of a name: chosen by the user, else the given one, else the palette. */
  color: (name: string, given: string | undefined, index: number) => string;
  lines: ReferenceLine[];
  notes: Annotation[];
  /** Names switched off in the legend. */
  hidden: Set<string>;
  toggled: (name: string, visible: boolean) => void;
  /** What the reader changed (zoom, folded nodes); kept between drawings. */
  view: View;
  redraw: () => void;
  /** Marks read with the arrow keys, one list by series (`addMark`). Rows of the table when empty. */
  marks: Mark[][];
  /** Linked cursors: tells the charts of the same `sync` group what is pointed at (null: nothing). */
  sync: (key: SyncKey | null) => void;
  /** What to show when another chart of the group points at something. */
  synced: (show: (key: SyncKey | null) => void) => void;
}
export interface View {
  folded: Set<unknown>;
  range: [number, number] | null;
  scale: number;
  x: number;
  y: number;
  rotate: [number, number] | null;
  /** Zoom of the whole drawing. */
  pan: Pan;
}
export const newView = (): View => ({
  folded: new Set(),
  range: null,
  scale: 1,
  x: 0,
  y: 0,
  rotate: null,
  pan: { k: 1, x: 0, y: 0 },
});

export const text = (
  c: Ctx,
  x: number,
  y: number,
  s: string,
  parent: Element,
  o: { anchor?: 'start' | 'middle' | 'end'; size?: number; fill?: string; weight?: number } = {},
) =>
  svgEl(
    'text',
    {
      x,
      y,
      'text-anchor': o.anchor ?? 'start',
      'font-size': o.size ?? SIZE,
      fill: o.fill ?? c.theme.label,
      'font-weight': o.weight,
      'font-family': c.theme.font,
    },
    parent,
    s,
  );

/** Legend, at the bottom unless the spec says otherwise, wrapped on several lines; `shape` draws the point of the series. Returns the height used. */
export function legend(
  c: Ctx,
  items: { name: string; color: string; value?: string; shape?: PointShape }[],
  toggles = false,
): number {
  if (!items.length) return 0;
  const o = c.legendAt ?? {};
  const side = o.side;
  const room = side ? side - 30 : c.w - 40;
  const lines: { name: string; key: string; color: string; w: number; shape?: PointShape }[][] = [[]];
  let used = 0;
  for (const it of items) {
    c.legendItems.push({ name: it.name, color: it.color, visible: !c.hidden.has(it.name) });
    const label = fit(it.value ? `${it.name} ${it.value}` : it.name, room, SIZE, c.theme.font);
    const w = 22 + textWidth(label, SIZE, c.theme.font) + 16;
    if (lines[lines.length - 1].length && (side || used + w > c.w)) {
      lines.push([]);
      used = 0;
    }
    lines[lines.length - 1].push({ color: it.color, key: it.name, name: label, w, shape: it.shape });
    used += w;
  }
  const height = lines.length * 22 + 8;
  const g = svgEl('g', { 'data-part': 'legend' }, c.svg);
  const shift = { start: 0, center: 0.5, end: 1 }[o.align ?? 'center'];
  // a column beside the drawing: one name per line
  const y0 = side ? Math.max(0, (c.h - height) * shift) : c.h - height;
  lines.forEach((line, k) => {
    const wide = line.reduce((s, i) => s + i.w, 0);
    let x = side ? (o.position === 'left' ? 8 - side : c.w + 14) : Math.max(0, c.w - wide) * shift + 8;
    const y = y0 + 8 + k * 22;
    for (const it of line) {
      const off = c.hidden.has(it.key);
      const entry = svgEl(
        'g',
        { 'data-part': 'legend-item', 'data-series': it.key, opacity: off ? 0.4 : undefined },
        g,
      );
      svgEl('rect', { x: x - 2, y: y - 3, width: it.w - 8, height: 20, fill: 'transparent' }, entry);
      if (it.shape) marker(it.shape, x + 6, y + 7, 5, { fill: it.color }, entry);
      else svgEl('rect', { x, y: y + 1, width: 12, height: 12, rx: 3, fill: it.color }, entry);
      text(c, x + 18, y + 11, it.name, entry);
      if (toggles) {
        clickable(entry, it.key, () => {
          if (o.onClick?.(it.key, off) === false) return;
          if (off) c.hidden.delete(it.key);
          else c.hidden.add(it.key);
          c.toggled(it.key, off);
          c.hide();
          c.redraw();
        });
        entry.setAttribute('aria-pressed', String(!off));
      }
      x += it.w;
    }
  });
  if (side) return 0;
  if (o.position === 'top') g.setAttribute('data-at', String(height));
  return height;
}

export function gradient(c: Ctx, color: string, from: number, to: number, horizontal = false): string {
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const g = svgEl(
    'linearGradient',
    horizontal ? { id, x1: 0, x2: 1, y1: 0, y2: 0 } : { id, x1: 0, x2: 0, y1: 0, y2: 1 },
    defs,
  );
  svgEl('stop', { offset: 0, 'stop-color': color, 'stop-opacity': from }, g);
  svgEl('stop', { offset: 1, 'stop-color': color, 'stop-opacity': to }, g);
  return `url(#${id})`;
}

export const addMark = (c: Ctx, m: Mark, series = 0): void => {
  (c.marks[series] ??= []).push(m);
  if (m.el && m.point) c.bind(m.el, m.point, m.title, m.rows);
};
/** Text of a tooltip, said by screen readers. */
export const said = (title: string, rows: Row[] = []): string =>
  [title, ...rows.map((r) => (r.value === undefined ? r.name : r.name ? `${r.name}: ${r.value}` : r.value))]
    .filter(Boolean)
    .join(', ');

export const isNum = (v: number | null | undefined): v is number => v != null && Number.isFinite(v);

/** Where a pointer is, in drawing coordinates. */
export function pointerAt(c: Ctx, e: Event): [number, number] {
  const b = c.root.getBoundingClientRect();
  const p = e as PointerEvent;
  const { pan } = c.view;
  return [(p.clientX - b.left - c.left - pan.x) / pan.k, (p.clientY - b.top - c.top - pan.y) / pan.k];
}

/** Mouse and touch on a zone, in drawing coordinates. */
export function hover(c: Ctx, zone: Element, show: (x: number, y: number) => void, leave?: () => void): void {
  const at = (e: Event): void => {
    show(...pointerAt(c, e));
  };
  zone.addEventListener('pointermove', at);
  // a tap on a touch screen moves no pointer
  zone.addEventListener('pointerdown', at);
  zone.addEventListener('pointerleave', () => {
    leave?.();
    c.hide();
  });
}

/** Opens a label on a small card, kept inside the drawing. */
export function note(c: Ctx, x: number, y: number, n: Annotation): void {
  const color = n.color ?? c.theme.strong;
  const w = textWidth(n.text, 11, c.theme.font) + 14;
  const up = y > 40;
  const bx = Math.max(2, Math.min(c.w - w - 2, x - w / 2));
  const by = up ? y - 32 : y + 12;
  const g = svgEl('g', { 'data-part': 'note' }, c.svg);
  svgEl('line', { x1: x, x2: x, y1: y, y2: up ? by + 20 : by, stroke: color }, g);
  svgEl('circle', { cx: x, cy: y, r: 4, fill: color, stroke: c.theme.halo, 'stroke-width': 1.5 }, g);
  svgEl('rect', { x: bx, y: by, width: w, height: 20, rx: 6, fill: c.theme.surface, stroke: color }, g);
  text(c, bx + w / 2, by + 14, n.text, g, { anchor: 'middle', size: 11, fill: c.theme.strong });
}

/** Horizontal or vertical reference line with its label. */
export function refLine(
  c: Ctx,
  l: ReferenceLine,
  p: number,
  vertical: boolean,
  box: { L: number; R: number; T: number; B: number },
): void {
  const color = l.color ?? c.theme.strong;
  const g = svgEl('g', { 'data-part': 'line' }, c.svg);
  svgEl(
    'line',
    {
      ...(vertical ? { x1: p, x2: p, y1: box.T, y2: box.B } : { x1: box.L, x2: box.R, y1: p, y2: p }),
      stroke: color,
      'stroke-width': 1.5,
      'stroke-dasharray': l.dashed === false ? undefined : '6 4',
    },
    g,
  );
  if (!l.label) return;
  const t = text(
    c,
    vertical ? Math.min(p + 5, c.w - textWidth(l.label, 11, c.theme.font) - 2) : box.R - 2,
    vertical ? box.T + 10 : p - 5,
    l.label,
    g,
    { anchor: vertical ? 'start' : 'end', size: 11, fill: color, weight: 600 },
  );
  t.setAttribute('paint-order', 'stroke');
  t.setAttribute('stroke', c.theme.surface);
  t.setAttribute('stroke-width', '3');
}

/** Makes an element clickable with the mouse and the keyboard. */
export function clickable(e: SVGElement, label: string, action: () => void): void {
  e.style.cursor = 'pointer';
  e.setAttribute('tabindex', '0');
  e.setAttribute('role', 'button');
  e.setAttribute('aria-label', label);
  e.addEventListener('click', action);
  e.addEventListener('keydown', (k) => {
    if (k.key === 'Enter' || k.key === ' ') {
      k.preventDefault();
      action();
    }
  });
}

/** Black or white, whichever reads better on a hex colour. */
export function inkOn(color: string): string {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color);
  if (!m) return '#ffffff';
  const hex = m[1].length === 3 ? m[1].replace(/./g, (d) => d + d) : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#111827' : '#ffffff';
}
