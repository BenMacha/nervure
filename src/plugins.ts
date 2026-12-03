// Plugins ready to use, kept out of the main bundle: `import { centerLabel } from '@nervure/chart/plugins'`.
import type { NervurePlugin, PluginContext } from './types.ts';

const font = (c: PluginContext) => c.theme.font;

export interface PlotAreaBorderOptions {
  /** Colour of the line; the grid colour of the theme by default. */
  color?: string;
  width?: number;
  /** Rounded corners, in pixels. */
  radius?: number;
  dashed?: boolean;
  /** A fill behind the marks, such as `rgba(0,0,0,.03)`. */
  fill?: string;
}
/** A frame around the area where the data is drawn (inside the axes). */
export function plotAreaBorder(o: PlotAreaBorderOptions = {}): NervurePlugin {
  return {
    id: 'plotAreaBorder',
    afterDraw(c) {
      const { x, y, width, height } = c.area;
      const box = { x, y, width: Math.max(0, width), height: Math.max(0, height), rx: o.radius ?? 0 };
      if (o.fill) c.add('rect', { ...box, fill: o.fill, 'data-part': 'plot-area' }, 'below');
      c.add('rect', {
        ...box,
        fill: 'none',
        stroke: o.color ?? c.theme.grid,
        'stroke-width': o.width ?? 1,
        'stroke-dasharray': o.dashed ? '4 3' : undefined,
        'pointer-events': 'none',
        'data-part': 'plot-border',
      });
    },
  };
}

export interface CenterLabelOptions {
  /** The text, or what writes it from the context (the spec, whether it is empty). */
  text: string | ((context: PluginContext) => string);
  /** A smaller line under it. */
  sub?: string | ((context: PluginContext) => string);
  color?: string;
  /** Font size; it follows the size of the hole by default. */
  size?: number;
}
/** Text in the hole of a donut, a pie or a gauge; in the middle of the drawing for other charts. */
export function centerLabel(o: CenterLabelOptions): NervurePlugin {
  const read = (v: CenterLabelOptions['text'] | undefined, c: PluginContext) => (typeof v === 'function' ? v(c) : v);
  return {
    id: 'centerLabel',
    afterDraw(c) {
      const { area, hole } = c;
      const x = hole?.x ?? area.x + area.width / 2;
      const y = hole?.y ?? area.y + area.height / 2;
      const r = hole?.r ?? Math.min(area.width, area.height) / 2;
      const size = o.size ?? Math.round(Math.max(11, Math.min(32, r * 0.38)));
      const main = read(o.text, c) ?? '';
      const sub = read(o.sub, c);
      const at = (dy: number, words: string, big: boolean) =>
        c.add(
          'text',
          {
            x,
            y: y + dy,
            'text-anchor': 'middle',
            'dominant-baseline': 'central',
            'font-family': font(c),
            'font-size': big ? size : Math.max(10, Math.round(size * 0.45)),
            'font-weight': big ? 700 : undefined,
            fill: big ? (o.color ?? c.theme.strong) : c.theme.muted,
            'pointer-events': 'none',
            'data-part': 'center-label',
          },
          'above',
          words,
        );
      at(sub ? -size * 0.3 : 0, main, true);
      if (sub) at(size * 0.55, sub, false);
    },
  };
}

export interface EmptyStateOptions {
  /** `No data` by default. */
  text?: string;
  color?: string;
}
/** A message in the middle of the chart when the spec has no value to show. */
export function emptyState(o: EmptyStateOptions = {}): NervurePlugin {
  return {
    id: 'emptyState',
    afterDraw(c) {
      if (!c.empty) return;
      c.add(
        'text',
        {
          x: c.width / 2,
          y: c.height / 2,
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          'font-family': font(c),
          'font-size': 13,
          fill: o.color ?? c.theme.muted,
          role: 'status',
          'data-part': 'empty-state',
        },
        'above',
        o.text ?? 'No data',
      );
    },
  };
}
