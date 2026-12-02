import type { Base, LegendOptions } from '../types.ts';

export interface Sample {
  name: string;
  values: number[];
  color?: string;
}
export interface ViolinSpec extends Base {
  type: 'violin';
  data: Sample[];
}
export interface BeeswarmSpec extends Base {
  type: 'beeswarm';
  data: Sample[];
}
export interface RidgelineSpec extends Base {
  type: 'ridgeline';
  data: Sample[];
}
export interface HistogramSpec extends Base {
  type: 'histogram';
  values: number[];
  bins?: number;
  color?: string;
  /** Draws the density too. */ curve?: boolean;
}
export interface ErrorBarSpec extends Base {
  type: 'errorbar';
  data: { name: string; value: number; low: number; high: number; color?: string }[];
}
/** Either `values`, from which the box is computed, or the five numbers. */
export interface Box {
  name: string;
  values?: number[];
  min?: number;
  q1?: number;
  median?: number;
  q3?: number;
  max?: number;
  outliers?: number[];
  color?: string;
}
export interface BoxplotSpec extends Base {
  type: 'boxplot';
  data: Box[];
}
export interface HexbinSpec extends Base {
  type: 'hexbin';
  data: { x: number; y: number }[];
  /** Radius of a hexagon in pixels. */ radius?: number;
  color?: string;
  xLabel?: string;
  yLabel?: string;
}

// Batch A: distribution and statistics.
interface Axes {
  xLabel?: string;
  yLabel?: string;
}
export interface DensitySpec extends Base, Axes {
  type: 'density';
  data: Sample[];
  /** Width of the kernel, in the unit of the values; Silverman's rule by default. */ bandwidth?: number;
  /** A small mark under the curve for each value. */ rug?: boolean;
  legend?: boolean | LegendOptions;
}
export interface EcdfSpec extends Base, Axes {
  type: 'ecdf';
  data: Sample[];
  legend?: boolean | LegendOptions;
}
/** Quantiles of each sample against those of a normal distribution, with the line they follow if it is normal. */
export interface QQSpec extends Base, Axes {
  type: 'qq';
  data: Sample[];
  legend?: boolean | LegendOptions;
}
export interface RaincloudSpec extends Base {
  type: 'raincloud';
  data: Sample[];
}
export interface WilkinsonSpec extends Base {
  type: 'wilkinson';
  values: number[];
  /** About how many stacks across the axis. */ bins?: number;
  color?: string;
  xLabel?: string;
}
export interface StripSpec extends Base {
  type: 'strip';
  data: Sample[];
}
export interface ContourSpec extends Base, Axes {
  type: 'contour';
  data: { x: number; y: number }[];
  /** Number of lines, 6 by default. */ levels?: number;
  /** Draws the points under the lines (default true). */ points?: boolean;
  color?: string;
}
export interface RegressionSpec extends Base, Axes {
  type: 'regression';
  data: { x: number; y: number; label?: string }[];
  /** 1: a straight line (default); 2: a parabola. */ degree?: 1 | 2;
  /** Confidence of the band around the line, 0.95 by default; false hides it. */ band?: number | false;
  color?: string;
}
export interface FanSpec extends Base {
  type: 'fan';
  /** Names of the periods, history then forecast. */ labels?: string[];
  history: number[];
  /** Each forecast period: the central value and its ranges, from the narrowest to the widest. */
  forecast: { value: number; ranges: [number, number][] }[];
  /** Confidence of each range in %, 50, 80 and 95 by default. */ levels?: number[];
  color?: string;
}
export type DistributionCharts =
  | ViolinSpec
  | BeeswarmSpec
  | RidgelineSpec
  | HistogramSpec
  | ErrorBarSpec
  | BoxplotSpec
  | HexbinSpec
  // Batch A
  | DensitySpec
  | EcdfSpec
  | QQSpec
  | RaincloudSpec
  | WilkinsonSpec
  | StripSpec
  | ContourSpec
  | RegressionSpec
  | FanSpec;
