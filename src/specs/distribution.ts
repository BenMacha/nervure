import type { Base } from '../types.ts';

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
export type DistributionCharts =
  ViolinSpec | BeeswarmSpec | RidgelineSpec | HistogramSpec | ErrorBarSpec | BoxplotSpec | HexbinSpec;
