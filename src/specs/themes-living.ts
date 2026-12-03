import type { Base, LegendOptions } from '../types.ts';
import type { Base3D } from './3d.ts';

// Theme charts of everyday life: transport, cars, real estate, financing, crypto, money and products.
// `import '@nervure/chart/themes'`, or cdn/nervure.themes.min.js after nervure.min.js. The rules they draw (classes,
// ratios, reference prices) are examples to read a picture by, not financial, legal or technical advice.

// Transport

/** A way of moving, drawn with its own icon. */
export type TravelMode = 'walk' | 'bike' | 'scooter' | 'bus' | 'tram' | 'metro' | 'train' | 'car' | 'carpool' | 'plane';

/** Delay heat strip: lines down the side, hours across, each cell coloured by the average delay. */
export interface DelaysSpec extends Base {
  type: 'delays';
  /** Names of the columns: `'06'`, `'07'`… or `'Mon'`, `'Tue'`… */
  hours: string[];
  /** One row for each line; `delays` in minutes, one for each column, null when nothing runs. */
  lines: { name: string; delays: (number | null)[]; color?: string }[];
  /** Minutes from which a trip counts as late: 5 by default. */
  late?: number;
  onItemClick?: (name: string) => void;
}

/** Share of each way of travelling, with an icon for each, and a second split to compare with. */
export interface ModeShareSpec extends Base {
  type: 'modeshare';
  /** Trips, people or kilometres by mode. */
  data: { mode: TravelMode; value: number; name?: string; color?: string }[];
  /** Name of `data`: `Today`, `2026`… */
  name?: string;
  /** A second split drawn under the first one: a target or another year. */
  compare?: { name: string; data: { mode: TravelMode; value: number }[] };
  legend?: boolean | LegendOptions;
}

/** One leg of a trip: on foot, waiting, on board, at the wheel. */
export interface JourneyLeg {
  kind: 'walk' | 'wait' | 'ride' | 'drive' | 'bike' | 'park';
  minutes: number;
  /** The line or the road: `Bus 12`, `A6`. */
  name?: string;
}
/** Door to door, several ways of making the same trip: their legs to scale, the time, cost and CO₂ of each. */
export interface JourneysSpec extends Base {
  type: 'journeys';
  data: { name: string; mode?: TravelMode; legs: JourneyLeg[]; cost?: number; co2?: number; color?: string }[];
  onItemClick?: (name: string) => void;
}

// Cars

/** A car dashboard: speed and engine speed on two dials, fuel or battery, temperature and gear. */
export interface CarClusterSpec extends Base {
  type: 'carcluster';
  speed: number;
  /** End of the speed dial: 220 by default. */
  maxSpeed?: number;
  /** `km/h` by default. */
  speedUnit?: string;
  /** Engine speed, in revolutions per minute; an electric car shows `power` instead. */
  rpm?: number;
  /** End of the rev counter: 7000 by default; the red zone starts at `redline` (85 % of it by default). */
  maxRpm?: number;
  redline?: number;
  /** Power drawn, in kW, from -50 (regeneration) to `maxPower`, for an electric car. */
  power?: number;
  maxPower?: number;
  /** Fuel or battery left, from 0 to 100. */
  fuel?: number;
  electric?: boolean;
  /** Coolant or battery temperature, in °C. */
  temperature?: number;
  gear?: string;
  /** Distance left, in the unit of the speed. */
  range?: number;
  odometer?: number;
}

/** A charge of an electric car: state of charge and power over the session, with the energy added. */
export interface EvChargeSpec extends Base {
  type: 'evcharge';
  /** Readings: minutes since the start, state of charge in %, power in kW. */
  data: { minute: number; soc: number; power: number }[];
  /** State of charge to stop at: 80 by default. */
  target?: number;
  /** Price of one kWh, for the cost of the session. */
  price?: number;
}

/** Work done and to come on a car, along its odometer. */
export interface CarServiceSpec extends Base {
  type: 'carservice';
  /** Distance on the odometer now. */
  odometer: number;
  /** `km` by default. */
  unit?: string;
  events: {
    name: string;
    /** Odometer at the time of the work, or when it is due. */
    at: number;
    date?: string;
    cost?: number;
    kind?: 'service' | 'tyres' | 'brakes' | 'inspection' | 'repair' | 'battery';
    /** False: planned. True by default for work behind the odometer. */
    done?: boolean;
  }[];
  onItemClick?: (name: string) => void;
}

// Real estate

/** Price per m² of districts on one ladder, from the cheapest to the dearest, with a home placed on it. */
export interface PriceLadderSpec extends Base {
  type: 'priceladder';
  data: { name: string; value: number; low?: number; high?: number }[];
  /** A home or an offer to place on the ladder. */
  mark?: { name: string; value: number };
  /** `/m²` by default. */
  unit?: string;
  onItemClick?: (name: string) => void;
}

/** Rental yield for a range of prices and rents: price across, monthly rent down. */
export interface YieldGridSpec extends Base {
  type: 'yieldgrid';
  prices: number[];
  rents: number[];
  /** Share of the rent lost to charges, tax and empty months: 0 by default (gross yield). */
  charges?: number;
  /** Yield sought, in %: the cells at or above it are written in bold. */
  target?: number;
  /** The home studied, ringed: its price and rent. */
  mark?: { price: number; rent: number };
}

/** One lot of a building: a flat, a shop, an office. */
export interface Lot {
  name: string;
  state: string;
  rooms?: number;
  area?: number;
  price?: number;
}
/** A new-build programme in 3D: floors of lots, coloured by sale state, that turns when dragged. */
export interface Lots3DSpec extends Base3D {
  type: 'lots3d';
  /** From the ground floor up. */
  floors: { name?: string; lots: Lot[] }[];
  /** States in the order of the legend: free, reserved, sold by default. */
  states?: string[];
  colors?: Record<string, string>;
  legend?: boolean | LegendOptions;
  onItemClick?: (name: string) => void;
}

// Financing

/** A loan paid back in equal monthly payments: principal and interest of each year, and what is left to pay. */
export interface AmortizationSpec extends Base {
  type: 'amortization';
  amount: number;
  /** Yearly rate, in %. */
  rate: number;
  years: number;
  /** Yearly insurance, in % of the amount borrowed. */
  insurance?: number;
  /** First year, for the labels: 1 by default. */
  start?: number;
  legend?: boolean | LegendOptions;
}

/** Debt ratio: monthly charges against income, on a dial with the usual limit. */
export interface DebtRatioSpec extends Base {
  type: 'debtratio';
  /** Monthly income. */
  income: number;
  /** Monthly loan payments and other charges. */
  charges: { name: string; value: number; color?: string }[];
  /** Highest ratio, in %: 35 by default (a common French rule, shown as an example). */
  limit?: number;
  /** Where the dial turns amber: 33 by default. */
  warn?: number;
}

/** How much one can borrow for each length of loan, with the deposit and the price aimed at. */
export interface BorrowingSpec extends Base {
  type: 'borrowing';
  /** Monthly income. */
  income: number;
  /** Monthly charges already paid. */
  charges?: number;
  /** Highest debt ratio, in %: 35 by default. */
  ratio?: number;
  /** Rate of each length, in years and %. */
  rates: { years: number; rate: number }[];
  /** Yearly insurance, in % of the amount. */
  insurance?: number;
  deposit?: number;
  /** Price of the home sought, fees included. */
  price?: number;
  legend?: boolean | LegendOptions;
}

// Crypto

/** Supply of a coin that halves its reward on a schedule: coins issued, reward of each era, the next halving. */
export interface HalvingSpec extends Base {
  type: 'halving';
  /** Current block height. */
  height: number;
  /** Reward of the first era: 50 by default. */
  reward?: number;
  /** Blocks between two halvings: 210 000 by default. */
  interval?: number;
  /** Minutes between blocks: 10 by default. */
  minutes?: number;
  /** Year of the first block: 2009 by default. */
  start?: number;
  /** `BTC` by default. */
  symbol?: string;
  /** Eras drawn: 8 by default. */
  eras?: number;
}

/** Volatility cone: the range of past volatility over several windows, and where it stands now. */
export interface VolConeSpec extends Base {
  type: 'volcone';
  /** Closing prices, one a day, oldest first. */
  prices: number[];
  /** Windows, in days: 7, 14, 30, 60, 90 by default. */
  windows?: number[];
  /** Days in a year, to put the volatility on a year: 365 by default (markets that never close). */
  year?: number;
  legend?: boolean | LegendOptions;
}

/** A wallet: what each coin is worth, its share, its move over a day and against what it cost. */
export interface WalletSpec extends Base {
  type: 'wallet';
  data: {
    name: string;
    symbol?: string;
    /** Value now. */
    value: number;
    /** Coins held. */
    amount?: number;
    /** Change over a day, in %. */
    change?: number;
    /** What it cost. */
    cost?: number;
    color?: string;
  }[];
  onItemClick?: (name: string) => void;
}

// Money

/** Savings that grow with interest: what was put in and what the interest added, year by year. */
export interface CompoundSpec extends Base {
  type: 'compound';
  /** Saved at the start. */
  initial?: number;
  /** Saved each month. */
  monthly: number;
  /** Yearly rate, in %. */
  rate: number;
  years: number;
  /** An amount to reach: the year it is reached is marked. */
  goal?: number;
  legend?: boolean | LegendOptions;
}

/** Budget envelopes: one for each kind of spending, filled as the money goes, with the pace of the month. */
export interface EnvelopesSpec extends Base {
  type: 'envelopes';
  data: { name: string; budget: number; spent: number; color?: string }[];
  /** Share of the month gone, from 0 to 1: a mark of where the spending should be. */
  elapsed?: number;
  onItemClick?: (name: string) => void;
}

/** Exchange rates against one currency: the amount in each, its move and its recent path. */
export interface FxBoardSpec extends Base {
  type: 'fxboard';
  /** Code of the base currency: `EUR`. */
  base: string;
  /** Amount converted: 1 by default. */
  amount?: number;
  /** Rates for one unit of the base; `history` ends with the current rate. */
  data: { code: string; name?: string; rate: number; history?: number[] }[];
  onItemClick?: (code: string) => void;
}

// Products

/** Products side by side, feature by feature, the best of each row marked. */
export interface SpecMatrixSpec extends Base {
  type: 'specmatrix';
  products: { name: string; price?: number; rating?: number; badge?: string; color?: string }[];
  features: {
    name: string;
    /** One value for each product: a number, yes or no, or a text. */
    values: (number | boolean | string | null)[];
    /** For numbers: which end is best. `high` by default. */
    better?: 'high' | 'low';
    unit?: string;
  }[];
  onItemClick?: (name: string) => void;
}

/** Reviews of a product: the average in stars, how many gave each, and scores by aspect. */
export interface RatingsSpec extends Base {
  type: 'ratings';
  /** Reviews with 5, 4, 3, 2 and 1 star, in that order. */
  counts: number[];
  /** Scores out of 5 by aspect: quality, price, delivery. */
  aspects?: { name: string; value: number }[];
}

/** Price of a product over time, its promotions and the reference price each one is measured against. */
export interface PriceTrackSpec extends Base {
  type: 'pricetrack';
  /** Prices on the days they changed, or every day: `2026-03-01`. */
  data: { date: string; price: number }[];
  promos?: { from: string; to: string; name?: string }[];
  /** Days before a promotion where the reference price is looked for (its lowest price): 30 by default. */
  window?: number;
}

/** Stock over time against its reorder point and safety stock, with the orders placed and received. */
export interface StockLevelSpec extends Base {
  type: 'stocklevel';
  data: { date: string; stock: number }[];
  /** Level at which an order is placed. */
  reorder: number;
  /** Level kept against surprises. */
  safety?: number;
  /** Room in the store. */
  max?: number;
  orders?: { placed: string; received?: string; quantity: number }[];
  /** `units` by default. */
  unit?: string;
}

export type LivingCharts =
  | DelaysSpec
  | ModeShareSpec
  | JourneysSpec
  | CarClusterSpec
  | EvChargeSpec
  | CarServiceSpec
  | PriceLadderSpec
  | YieldGridSpec
  | Lots3DSpec
  | AmortizationSpec
  | DebtRatioSpec
  | BorrowingSpec
  | HalvingSpec
  | VolConeSpec
  | WalletSpec
  | CompoundSpec
  | EnvelopesSpec
  | FxBoardSpec
  | SpecMatrixSpec
  | RatingsSpec
  | PriceTrackSpec
  | StockLevelSpec;
