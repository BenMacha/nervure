import type { DomainCharts } from './specs/domain.ts';
import type { Format } from './core/format.ts';
export type { Format, FormatOptions } from './core/format.ts';
import type { MapCharts } from './specs/map.ts';
import type { GridCharts } from './specs/grid.ts';
import type { DiagramCharts } from './specs/diagram.ts';
import type { FlowCharts } from './specs/flow.ts';
import type { CircularCharts } from './specs/circular.ts';
import type { ComparisonCharts } from './specs/comparison.ts';
import type { DistributionCharts } from './specs/distribution.ts';
import type { FinanceCharts } from './specs/finance.ts';
import type { TimeCharts } from './specs/time.ts';
export type * from './specs/finance.ts';
export type * from './specs/distribution.ts';
export type * from './specs/comparison.ts';
export type * from './specs/circular.ts';
export type * from './specs/flow.ts';
export type * from './specs/diagram.ts';
export type * from './specs/grid.ts';
export type * from './specs/map.ts';
export type * from './specs/domain.ts';
export type * from './specs/time.ts';
// Places
import type { PlacesCharts } from './specs/places.ts';
export type * from './specs/places.ts';
// Health
import type { HealthCharts } from './specs/health.ts';
export type * from './specs/health.ts';
// Sport
import type { SportCharts } from './specs/sport.ts';
export type * from './specs/sport.ts';
/** Colours and fonts. Every field is optional when passed by the caller. */
export interface Theme {
  strong: string;
  label: string;
  muted: string;
  grid: string;
  halo: string;
  surface: string;
  font: string;
  /** Colours used when a series or a point has none. */ palette: string[];
}

/** A line across the chart: a target, an average, a date. */
export interface ReferenceLine {
  value?: number;
  /** Vertical line on a category (xy) or on the x axis (scatter). */ at?: string | number | Date;
  axis?: number;
  label?: string;
  color?: string;
  dashed?: boolean;
}
/** A shaded zone: a stretch of categories (`from`, `to`), or a range of values (`min`, `max`). */
export interface Zone {
  /** A category, or a date on a time axis. */
  from?: string | number | Date;
  to?: string | number | Date;
  min?: number;
  max?: number;
  axis?: number;
  label?: string;
  color?: string;
  /** 0.08 by default. */
  opacity?: number;
}
/** A note pinned on the chart. `at` is a category (xy) or an x value (scatter). */
export interface Annotation {
  at: string | number | Date;
  value: number;
  text: string;
  color?: string;
  axis?: number;
}

/**
 * Colour worked out from a value: `(value, index, category) => colour`, for example red below zero.
 * Only from code: a JSON spec (the editor, the MCP server) keeps plain colour texts.
 */
export type ColorFn = (value: number, index: number, category: string) => string;
/** Shape of a point: on lines, areas, scatter and radar charts, and in the legend. */
export type PointShape = 'circle' | 'square' | 'triangle' | 'diamond' | 'cross' | 'star' | 'rect-rot';
/** How the points of a series are drawn. */
export interface PointStyle {
  /** `circle` by default. */
  shape?: PointShape;
  /** Radius in pixels, 4 by default. */
  size?: number;
}

export interface Series {
  name: string;
  data: (number | null)[];
  /** A colour, or a function of each value (`(value, index, category) => colour`, from code only). */
  color?: string | ColorFn;
  kind?: 'line' | 'bar' | 'area' | 'band';
  /** Lower bound of a `band` (`data` is the upper one). */
  low?: (number | null)[];
  /** Colour of one point or bar, when it differs from the series; or a function of each value (from code only). */
  colors?: (string | undefined)[] | ColorFn;
  /** With `stacked`: bars of the same `stack` pile up, other stacks stand beside them in the category. */
  stack?: string;
  dashed?: boolean;
  gradient?: boolean;
  /** Points on a line or an area: `false` hides them, `{ shape, size }` changes them. */
  dots?: boolean | PointStyle;
  showLabel?: boolean;
  /** Text of each label, instead of the formatted value. */
  labels?: (string | undefined)[];
  /** Joins points with straight segments (default), a smooth curve or steps. */
  curve?: 'linear' | 'smooth' | 'step';
  /** Index in `axes`. */
  axis?: number;
  legend?: boolean;
  width?: number;
  opacity?: number;
  /**
   * Missing values (`null`) of a line or an area: `break` cuts the line (default),
   * `join` links the points on each side, `zero` draws them at 0.
   */
  gaps?: 'break' | 'join' | 'zero';
  /** Stretches of the line drawn another way, by index: a forecast in dashes from index 9. */
  segments?: Segment[];
}
/** A stretch of a line or an area, from the point at index `from` to the one at `to` (the last by default). */
export interface Segment {
  from: number;
  to?: number;
  dashed?: boolean;
  color?: string;
  /** Opacity of the line, and of the area under it. */
  opacity?: number;
  /** Said after the value, in the tooltip and to screen readers: `forecast`. */
  label?: string;
}
/** Range, ticks and grid of a value axis. */
export interface AxisScale {
  /** `log` ignores zero and negative values. */ scale?: 'linear' | 'log';
  /** Fixed ends: the data cannot move them. */
  min?: number;
  max?: number;
  /** Ends the axis reaches at least; data beyond them still widens it. */
  suggestedMin?: number;
  suggestedMax?: number;
  /** Gap between two ticks, such as 5 (linear scale). */
  step?: number;
  /** About how many ticks (linear scale). */
  ticks?: number;
  /** A function, or options: { currency: 'EUR', compact: true }. */
  format?: Format;
  /** Text of each tick, before `format`: (value, index) => string. */
  tickFormat?: (value: number, index: number) => string;
  /** Grid lines of this axis: `false` hides them; `dashed` and `color` change them. */
  grid?: boolean | { dashed?: boolean; color?: string };
  title?: string;
}
export interface Axis extends AxisScale {
  side?: 'left' | 'right';
}

export interface DecorateContext {
  svg: SVGSVGElement;
  width: number;
  height: number;
  theme: Theme;
}
export interface Base {
  title?: string;
  description?: string;
  /** Writes every figure: a function, or options such as { currency: 'EUR', compact: true }. */
  format?: Format;
  /** Text written above the drawing (part of the exports). */
  heading?: string;
  subheading?: string;
  /** Pixels kept free above the drawing, for a header added by `decorate`. */
  insetTop?: number;
  /** Pixels kept free under the drawing (a watermark). */
  insetBottom?: number;
  /** Adds your own elements (header, watermark); they are part of the exports. */
  decorate?: (context: DecorateContext) => void;
}
export interface XYSpec extends Base {
  type: 'xy';
  /** Names, or dates: Date objects, ISO texts (`2024-03-01`), or timestamps with `xScale: 'time'`. */
  categories: (string | number | Date)[];
  /**
   * `time`: categories are dates, placed by time (uneven gaps drawn to scale), with ticks by span.
   * Chosen alone when every category is a Date or an ISO date; `category` keeps them evenly spaced.
   */
  xScale?: 'category' | 'time';
  series: Series[];
  axes?: Axis[];
  horizontal?: boolean;
  /** `percent`: each category fills the axis, its bars as shares of 100 %. Series with a `stack` pile up by group. */
  stacked?: boolean | 'percent';
  /** Rounded corners of the bars, in pixels: 4 by default, 0 for square bars. */
  radius?: number;
  /** Share of a category taken by its bars, from 0 to 1: 0.72 by default. */
  barWidth?: number;
  /** Horizontal bars: first category at the top (default) or at the bottom. */
  reverse?: boolean;
  totals?: boolean;
  legend?: boolean;
  labelWidth?: number;
  grid?: boolean | 'dashed';
  /** Title under the horizontal axis. */
  xTitle?: string;
  /** Angle of the category labels (vertical charts), for example -45. */
  labelAngle?: number;
  lines?: ReferenceLine[];
  annotations?: Annotation[];
  /** Shaded zones behind the series: a period, a forecast, a range of values. */
  zones?: Zone[];
  /** Drag on the chart to look closer, double click to come back (vertical charts). */
  zoom?: boolean;
  /** No axis, no legend, no margin: a sparkline. */
  bare?: boolean;
  /**
   * Long series: keeps the lowest and highest points of each stretch, so peaks stay.
   * `true`: about one point every 3 pixels; a number: the most points kept. Zooming in brings the detail back.
   */
  thin?: boolean | number;
}
export interface PieSpec extends Base {
  type: 'pie';
  data: { name: string; value: number; color?: string }[];
  inner?: number;
  outer?: number;
  labels?: boolean;
  /** Outside label of a slice. */ label?: (name: string, value: number, percent: number) => string;
  /** Text in the hole of a donut. */ center?: string;
  /** Colour of each slice from its value, `(value, index, name) => colour` (from code only); a slice's own `color` wins. */
  color?: ColorFn;
}
export interface RadarSpec extends Base {
  type: 'radar';
  indicators: { name: string; max?: number }[];
  series: {
    name: string;
    values: number[];
    color?: string;
    /** Points on the corners: `true`, or `{ shape, size }`. */ dots?: boolean | PointStyle;
  }[];
}
export interface GaugeSpec extends Base {
  type: 'gauge';
  value: number;
  max?: number;
  color?: string;
  /** Mark on the arc; several marks with a list (the first one is thicker). */ target?: number | number[];
  /** Size of the figure in pixels; it follows the size of the gauge by default. */
  figureSize?: number;
  name?: string;
  unit?: string;
}
export interface ScatterPoint {
  x: number;
  y: number;
  r?: number;
  label: string;
  color?: string;
  id?: string;
  /** Radius in pixels, instead of `r`. */ radius?: number;
  group?: string;
  /** Shape of this point, instead of the chart's `shape`. */ shape?: PointShape;
  [key: string]: unknown;
}
export interface ScatterSpec extends Base {
  type: 'scatter';
  data: ScatterPoint[];
  /** A colour, or a function `(y, index, label) => colour` (from code only); a point's own `color` wins. */
  color?: string | ColorFn;
  /** Shape of the points: `circle` by default. The canvas (`render`) always paints circles. */
  shape?: PointShape;
  xLabel?: string;
  yLabel?: string;
  /** Names written above the points. */
  labels?: boolean;
  legend?: boolean;
  lines?: ReferenceLine[];
  annotations?: Annotation[];
  /** Range, ticks, format and grid of each axis. */
  xAxis?: AxisScale;
  yAxis?: AxisScale;
  /** Axes crossing at zero, inside the drawing, instead of along its edges. */
  center?: boolean;
  tooltip?: (point: ScatterPoint, format: (v: number) => string) => string[];
  onPointClick?: (point: ScatterPoint) => void;
  /**
   * Points as SVG circles, or painted on one canvas: much faster with tens of thousands of points.
   * `auto` (default) uses a canvas above 3000 points, where there is one. Axes, legend and labels stay SVG.
   */
  render?: 'svg' | 'canvas' | 'auto';
}
export interface Item {
  name: string;
  value: number;
  color?: string;
  label?: string;
  id?: string;
}
interface Clickable {
  onItemClick?: (id: string) => void;
}
export interface TreemapSpec extends Base, Clickable {
  type: 'treemap';
  data: Item[];
}
export interface PackSpec extends Base, Clickable {
  type: 'pack';
  data: Item[];
}
export interface FunnelSpec extends Base, Clickable {
  type: 'funnel';
  data: Item[];
  /** Share of the first step (default) or of the previous one. */ rate?: 'first' | 'previous' | false;
}
/** Steps from a start to an end; `total: true` restarts from zero. */
export interface WaterfallSpec extends Base {
  type: 'waterfall';
  data: { name: string; value: number; total?: boolean; color?: string }[];
  up?: string;
  down?: string;
  totalColor?: string;
}
export interface HeatmapSpec extends Base {
  type: 'heatmap';
  columns: string[];
  rows: string[];
  values: (number | null)[][];
  color?: string;
  /** Values written in the cells. */ labels?: boolean;
  labelWidth?: number;
}
export interface TimelineBar {
  row: string;
  start: number;
  end: number;
  color?: string;
  label?: string;
  detail?: string;
}
export interface TimelineMark {
  row: string;
  at: number;
  color?: string;
  label?: string;
  id?: string;
}
/** Dates are timestamps in milliseconds. */
export interface TimelineSpec extends Base, Clickable {
  type: 'timeline';
  rows: string[];
  bars?: TimelineBar[];
  marks?: TimelineMark[];
  now?: number;
  nowLabel?: string;
  labelWidth?: number;
  formatDate?: (t: number) => string;
}
export interface TreeNode {
  name: string;
  color?: string;
  children?: TreeNode[];
}
/** Radial tree; a click on a node folds or unfolds it. */
export interface TreeSpec extends Base {
  type: 'tree';
  root: TreeNode;
  /** Deepest level whose names are written. */ labelDepth?: number;
}
/** A type added with `registerChart`. */
export interface CustomSpec extends Base {
  type: `custom:${string}`;
  [key: string]: unknown;
}
export type BasicCharts =
  | XYSpec
  | PieSpec
  | RadarSpec
  | GaugeSpec
  | ScatterSpec
  | TreemapSpec
  | PackSpec
  | FunnelSpec
  | WaterfallSpec
  | HeatmapSpec
  | TimelineSpec
  | TreeSpec;
export type ChartSpec =
  | BasicCharts
  | FinanceCharts
  | DistributionCharts
  | ComparisonCharts
  | CircularCharts
  | FlowCharts
  | DiagramCharts
  | GridCharts
  | MapCharts
  | DomainCharts /* families */
  | TimeCharts
  // Places
  | PlacesCharts
  // Health
  | HealthCharts
  | SportCharts
  | CustomSpec;

export type Easing =
  'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'bounce' | 'elastic' | (string & Record<never, never>);
export interface AnimationOptions {
  /** 2 is twice as fast. */
  speed?: number;
  /** Milliseconds for each element, instead of the timing of the chart. */
  duration?: number;
  /** Milliseconds before the first element. */
  delay?: number;
  /** `false`: everything moves together. */
  stagger?: boolean;
  /** A named easing (`bounce` and `elastic` overshoot), or any CSS easing. */
  easing?: Easing;
  /** `fade` replaces movement by a fade. */
  effect?: 'default' | 'fade';
  /** Plays again and again, with a pause between two runs; never when the reader asks for less motion. */
  loop?: boolean;
  /**
   * How the lines of `xy` charts come in: traced along their length (default),
   * `grow` up from the axis, or `draw` from left to right at an even pace, points and areas with them.
   */
  line?: 'trace' | 'grow' | 'draw';
  /** When to play: at once, when first seen on screen, or by `play()`. */
  start?: 'load' | 'visible' | 'manual';
}
export type ThemeInput = Partial<Theme> | 'light' | 'dark' | 'auto';
/** `md`: the data as a Markdown table. `figma`: an SVG made for Figma; the menu copies it, `download` saves it. */
export type ExportFormat = 'svg' | 'png' | 'csv' | 'md' | 'figma';
export interface ExportOptions {
  /** Written in the file only. */
  title?: string;
  subtitle?: string;
  caption?: string;
  background?: string;
  padding?: number;
  /** PNG only. */
  scale?: number;
  /**
   * SVG made to be pasted in Figma: layers named after the parts of the chart, plain colours instead of CSS
   * variables and `currentColor`, text with its font family, size and weight.
   */
  figma?: boolean;
}
export interface ToolbarOptions {
  formats?: readonly ExportFormat[];
  label?: string;
  labels?: Partial<Record<ExportFormat, string>>;
  icon?: string;
  fileName?: string;
  options?: ExportOptions;
}
export interface RenderOptions {
  /** A named theme, or your own colours. Stylesheets can also set `--nervure-*`. */
  theme?: ThemeInput;
  locale?: string;
  /** `false` draws at once. */
  animation?: boolean | AnimationOptions;
  /** Short form of `animation`. */
  animate?: boolean;
  /** The reader shows or hides a series in the legend. */
  onToggle?: (name: string, visible: boolean) => void;
  /** Zoom and drag of the whole drawing, for any chart. Lines, prices and maps also have `spec.zoom`. */
  zoom?: boolean;
  /** Export button. */
  toolbar?: boolean | ToolbarOptions;
  /**
   * Linked cursors: charts of the same group show the same category (or x value) under the pointer.
   * Any name; leave the group with `destroy`.
   */
  sync?: string;
  /** With `sync`: zooming an `xy` chart with `zoom` shows the same categories in the others. */
  syncZoom?: boolean;
  /** Reading with the keyboard (default `true`): Tab reaches the chart, arrows go from mark to mark. Read once. */
  keyboard?: boolean;
  /**
   * The data as an HTML table, formatted like the chart: under the host (`true`, `below`),
   * beside the drawing, or behind a Table button of the toolbar (`toggle`). Never in the SVG export.
   */
  table?: boolean | 'below' | 'beside' | 'toggle';
}
export interface ChartHandle {
  readonly svg: SVGSVGElement;
  /** Draws another spec, with its entrance animation. */
  update(spec: ChartSpec, options?: RenderOptions): void;
  /** Draws new data at once, without animation (live charts). */
  refresh(spec: ChartSpec): void;
  resize(): void;
  /** Plays the entrance animation (again). */
  play(): void;
  /** Colour of a series or of an item, by name. Kept until `resetColors`. */
  setColor(name: string, color: string): void;
  setPalette(colors: string[]): void;
  resetColors(): void;
  /** Adds a note or a line (`xy` and `scatter`). Kept until `clearNotes`. */
  addAnnotation(note: Annotation): void;
  addLine(line: ReferenceLine): void;
  clearNotes(): void;
  /** Shows or hides a series, as the legend does. */
  toggle(name: string, visible?: boolean): void;
  /** Shows the categories from one index to another (`xy` with `zoom`). */
  zoom(from: number, to: number): void;
  resetZoom(): void;
  destroy(): void;
  /** Standalone SVG document. */
  toSVG(options?: ExportOptions): string;
  toPNG(options?: ExportOptions | number, background?: string): Promise<Blob>;
  toCSV(): string;
  /** The data as a Markdown table, under the title of the chart. */
  toMarkdown(): string;
  /** Puts the Figma SVG on the clipboard, as `image/svg+xml` and as text: paste it in Figma. */
  copyForFigma(options?: ExportOptions): Promise<void>;
  /** Saves a file on the reader's computer. */
  download(format: ExportFormat, fileName?: string, options?: ExportOptions): Promise<void>;
}
