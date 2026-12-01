import type { Base } from '../types.ts';

export interface Candle {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}
interface Prices extends Base {
  data: Candle[];
  up?: string;
  down?: string;
  /** Moving averages to draw, in candles: [5, 20]. */ averages?: number[];
  /** Volume bars under the prices. */ volume?: boolean;
  /** Drag on the chart to look closer, double click to come back. */
  zoom?: boolean;
}
export interface CandlestickSpec extends Prices {
  type: 'candlestick';
}
export interface OhlcSpec extends Prices {
  type: 'ohlc';
}
/** Candles smoothed by the ones before them. */
export interface HeikinAshiSpec extends Prices {
  type: 'heikinashi';
}
/** One brick each time the price moves by `size`. */
export interface RenkoSpec extends Base {
  type: 'renko';
  data: { label: string; close: number }[];
  size?: number;
  up?: string;
  down?: string;
}
export type FinanceCharts = CandlestickSpec | OhlcSpec | HeikinAshiSpec | RenkoSpec;
