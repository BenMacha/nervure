import type { Base, Item } from '../types.ts';

/** Hexagons at columns and rows: a map in tiles, a board, a hive. */
export interface HexmapSpec extends Base {
  type: 'hexmap';
  data: { name: string; column: number; row: number; value?: number; color?: string }[];
  color?: string;
  onItemClick?: (name: string) => void;
}
/** Three shares that make a whole, in a triangle. */
export interface TernarySpec extends Base {
  type: 'ternary';
  axes: [string, string, string];
  data: { name: string; values: [number, number, number]; color?: string }[];
}
/** Dates as YYYY-MM-DD. */
export interface CalendarSpec extends Base {
  type: 'calendar';
  data: { date: string; value: number }[];
  color?: string;
  /** 0 for Sunday, 1 for Monday (default). */ firstDay?: 0 | 1;
}
export interface PunchcardSpec extends Base {
  type: 'punchcard';
  rows: string[];
  columns: string[];
  values: (number | null)[][];
  color?: string;
}
export interface WordCloudSpec extends Base {
  type: 'wordcloud';
  data: Item[];
}
/** Triangles up and down, one for each value. */
export interface TrianglesSpec extends Base {
  type: 'triangles';
  data: Item[];
  columns?: number;
  color?: string;
}
export type GridCharts = HexmapSpec | TernarySpec | CalendarSpec | PunchcardSpec | WordCloudSpec | TrianglesSpec;
