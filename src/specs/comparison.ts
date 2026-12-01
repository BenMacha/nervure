import type { Comparison } from '../core/compare.ts';
import type { Base, Item } from '../types.ts';

export type { Comparison };

export interface LollipopSpec extends Base {
  type: 'lollipop';
  data: Item[];
  horizontal?: boolean;
}
/** Two values joined by a line. */
export interface DumbbellSpec extends Base {
  type: 'dumbbell';
  data: { name: string; from: number; to: number }[];
  fromName?: string;
  toName?: string;
}
export interface BulletSpec extends Base {
  type: 'bullet';
  data: {
    name: string;
    value: number;
    target?: number;
    /** Ends of the bands, from the worst to the best. */ ranges?: number[];
    color?: string;
  }[];
}
export interface SlopeSpec extends Base {
  type: 'slope';
  columns: [string, string];
  data: { name: string; from: number; to: number; color?: string }[];
}
/** Ranks, 1 at the top. */
export interface BumpSpec extends Base {
  type: 'bump';
  categories: string[];
  series: { name: string; ranks: (number | null)[]; color?: string }[];
}
export interface ParetoSpec extends Base {
  type: 'pareto';
  data: Item[];
  /** Percentage line, 80 by default. */ threshold?: number;
}
/** Answers on both sides of a middle. */
export interface LikertSpec extends Base {
  type: 'likert';
  answers: string[];
  data: { name: string; values: number[] }[];
  colors?: string[];
}
export interface PopulationSpec extends Base {
  type: 'population';
  categories: string[];
  left: { name: string; data: number[]; color?: string };
  right: { name: string; data: number[]; color?: string };
}
/** Columns as wide as their total. */
export interface MarimekkoSpec extends Base {
  type: 'marimekko';
  columns: string[];
  series: { name: string; data: number[]; color?: string }[];
}
export interface PictogramSpec extends Base {
  type: 'pictogram';
  data: Item[];
  /** Value of one figure. */ unit?: number;
  shape?: 'person' | 'circle' | 'square' | 'star' | 'house';
}
export interface WaffleSpec extends Base {
  type: 'waffle';
  data: Item[];
  /** Cells by side, 10 by default. */ size?: number;
}
export interface ProgressSpec extends Base {
  type: 'progress';
  data: {
    name: string;
    value: number;
    max?: number;
    color?: string;
    /** Second line, under the bar. */
    detail?: string;
    /** Mark on the bar: what was expected by now, a threshold. */
    target?: number;
  }[];
  unit?: string;
}
export interface Bars3DSpec extends Base {
  type: 'bars3d';
  rows: string[];
  columns: string[];
  values: number[][];
  colors?: string[];
}
export interface StreamSpec extends Base {
  type: 'stream';
  categories: string[];
  series: { name: string; data: number[]; color?: string }[];
}
export interface HorizonSpec extends Base {
  type: 'horizon';
  categories: string[];
  series: { name: string; data: number[] }[];
  bands?: number;
  up?: string;
  down?: string;
}
export interface ParallelSpec extends Base {
  type: 'parallel';
  axes: string[];
  data: { name: string; values: number[]; color?: string; group?: string }[];
}
export interface KpiSpec extends Base {
  type: 'kpi';
  label: string;
  value: number;
  /** Where counting starts, 0 by default. */
  from?: number;
  unit?: string;
  /** Compared with it; short form of `compare`. */
  previous?: number;
  /** One or several figures to compare with: last year, the target… */
  compare?: Comparison | Comparison[];
  trend?: number[];
  color?: string;
  /** Colours of good and bad news. */
  up?: string;
  down?: string;
  /** A fall is good news. */
  lowerIsBetter?: boolean;
}
export type ComparisonCharts =
  | LollipopSpec
  | DumbbellSpec
  | BulletSpec
  | SlopeSpec
  | BumpSpec
  | ParetoSpec
  | LikertSpec
  | PopulationSpec
  | MarimekkoSpec
  | PictogramSpec
  | WaffleSpec
  | ProgressSpec
  | Bars3DSpec
  | StreamSpec
  | HorizonSpec
  | ParallelSpec
  | KpiSpec;
