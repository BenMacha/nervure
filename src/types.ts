/** Colours and fonts. Every field is optional when passed by the caller. */
export interface Theme { strong: string; label: string; muted: string; grid: string; halo: string; surface: string; font: string }

export interface Series {
  name: string;
  data: (number | null)[];
  color: string;
  kind?: 'line' | 'bar' | 'area' | 'band';
  /** Lower bound of a `band` (`data` is the upper one). */
  low?: (number | null)[];
  /** Colour of one point or bar, when it differs from the series. */
  colors?: (string | undefined)[];
  dashed?: boolean;
  gradient?: boolean;
  dots?: boolean;
  showLabel?: boolean;
  /** Index in `axes`. */
  axis?: number;
  legend?: boolean;
  width?: number;
  opacity?: number;
}
export interface Axis { side?: 'left' | 'right'; min?: number; max?: number; title?: string }

export interface DecorateContext { svg: SVGSVGElement; width: number; height: number; theme: Theme }
interface Base {
  title?: string; description?: string; format?: (value: number, series?: string) => string;
  /** Pixels kept free above the drawing, for a header added by `decorate`. */
  insetTop?: number;
  /** Adds your own elements (header, watermark); they are part of the exports. */
  decorate?: (context: DecorateContext) => void;
}
export interface XYSpec extends Base {
  type: 'xy'; categories: string[]; series: Series[]; axes?: Axis[]; horizontal?: boolean; stacked?: boolean;
  /** Horizontal bars: first category at the top (default) or at the bottom. */
  reverse?: boolean;
  totals?: boolean; legend?: boolean; labelWidth?: number; grid?: boolean | 'dashed';
}
export interface PieSpec extends Base { type: 'pie'; data: { name: string; value: number; color: string }[]; inner?: number; outer?: number; labels?: boolean; unit?: string }
export interface RadarSpec extends Base { type: 'radar'; indicators: { name: string; max?: number }[]; series: { name: string; values: number[]; color: string }[] }
export interface GaugeSpec extends Base { type: 'gauge'; value: number; max?: number; color: string; name?: string; unit?: string }
export interface ScatterPoint { x: number; y: number; r?: number; label: string; color?: string; id?: string; [key: string]: unknown }
export interface ScatterSpec extends Base {
  type: 'scatter'; data: ScatterPoint[]; color: string; xLabel?: string; yLabel?: string;
  tooltip?: (point: ScatterPoint, format: (v: number) => string) => string[];
  onPointClick?: (point: ScatterPoint) => void;
}
export type ChartSpec = XYSpec | PieSpec | RadarSpec | GaugeSpec | ScatterSpec;

export interface RenderOptions { theme?: Partial<Theme>; locale?: string; animate?: boolean }
export interface ChartHandle {
  readonly svg: SVGSVGElement;
  update(spec: ChartSpec, options?: RenderOptions): void;
  resize(): void;
  destroy(): void;
  /** Standalone SVG document. */
  toSVG(): string;
  toPNG(scale?: number, background?: string): Promise<Blob>;
}
