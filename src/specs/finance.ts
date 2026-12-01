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
/** Kagi: a line that turns only when prices come back by `reversal`; thick above the last shoulder, thin below the last waist. */
export interface KagiSpec extends Base {
  type: 'kagi';
  data: { label: string; close: number }[];
  /** Move that turns the line: a price, or a share (0.04 = 4 %) with `percent`. */
  reversal?: number;
  percent?: boolean;
  up?: string;
  down?: string;
}
export type FinanceCharts = CandlestickSpec | OhlcSpec | HeikinAshiSpec | RenkoSpec | KagiSpec;
