import type { Base, Item } from '../types.ts';

/** Petals of equal angle, as long as their value. */
export interface RoseSpec extends Base {
  type: 'rose';
  data: Item[];
  inner?: number;
}
export interface RadialBarSpec extends Base {
  type: 'radialbar';
  data: { name: string; value: number; max?: number; color?: string }[];
  unit?: string;
}
/** Values around a circle, such as the hours of a day. */
export interface PolarSpec extends Base {
  type: 'polar';
  categories: string[];
  series: { name: string; data: number[]; color?: string }[];
}
/** `matrix[i][j]`: what goes from the name i to the name j. */
export interface ChordSpec extends Base {
  type: 'chord';
  names: string[];
  matrix: number[][];
  colors?: string[];
}
export interface LiquidSpec extends Base {
  type: 'liquid';
  value: number;
  max?: number;
  unit?: string;
  color?: string;
  shape?: 'circle' | 'square' | 'drop';
}
export interface ThermometerSpec extends Base {
  type: 'thermometer';
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  color?: string;
}
export interface SpeedometerSpec extends Base {
  type: 'speedometer';
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  name?: string;
  zones?: { to: number; color: string }[];
}
export interface VennSpec extends Base {
  type: 'venn';
  sets: { name: string; value: number; color?: string }[];
  /** Shared by some sets, by their indexes: { of: [0, 1], value: 12 }. */ overlaps?: { of: number[]; value: number }[];
}
export type CircularCharts =
  RoseSpec | RadialBarSpec | PolarSpec | ChordSpec | LiquidSpec | ThermometerSpec | SpeedometerSpec | VennSpec;
