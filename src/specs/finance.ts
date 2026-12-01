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
export type FinanceCharts =
  | CandlestickSpec
  | OhlcSpec
  | HeikinAshiSpec
  | RenkoSpec
  | KagiSpec
  | PointFigureSpec
  | DepthSpec
  | VolumeProfileSpec
  | DrawdownSpec
  | ReturnsSpec;

/** Point and figure: a column of X while prices rise by `box`, of O while they fall; a new column after a move back of `reversal` boxes. */
export interface PointFigureSpec extends Base {
  type: 'pointfigure';
  data: { label: string; close: number }[];
  /** Price of one box; about a twentieth of the range by default. */
  box?: number;
  /** Boxes the price must come back to start a new column; 3 by default. */
  reversal?: number;
  up?: string;
  down?: string;
}
export interface DepthOrder {
  price: number;
  size: number;
}
/** Market depth: what buyers and sellers wait for, added up from the mid price outwards. */
export interface DepthSpec extends Base {
  type: 'depth';
  bids: DepthOrder[];
  asks: DepthOrder[];
  up?: string;
  down?: string;
}
/** Prices with the volume traded at each price level on the side; the busiest level is the point of control. */
export interface VolumeProfileSpec extends Base {
  type: 'volumeprofile';
  data: Candle[];
  /** Price levels of the profile; 24 by default. */
  bins?: number;
  /** Candles instead of a line of closes. */
  candles?: boolean;
  color?: string;
  up?: string;
  down?: string;
}
/** Underwater chart: how far a price or a portfolio stands below its last peak. */
export interface DrawdownSpec extends Base {
  type: 'drawdown';
  data: { label: string; value: number }[];
  color?: string;
}
export interface YearReturns {
  year: string | number;
  /** Twelve monthly returns in %, January first; null for a month without data. */
  months: (number | null)[];
}
/** Monthly returns: years by months, green above zero, red below, and the return of each year. */
export interface ReturnsSpec extends Base {
  type: 'returns';
  data: YearReturns[];
  up?: string;
  down?: string;
}
