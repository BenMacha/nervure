import type { Base, LegendOptions } from '../types.ts';

// Theme charts for weather, nature, electricity, nuclear power, oil and gas. They are a separate entry:
// `import '@nervure/chart/themes'`, or cdn/nervure.themes.min.js after nervure.min.js.

// Weather

/** One step of a meteogram: an hour or a few. */
export interface MeteogramStep {
  /** "06:00", "Mon 12h"… */
  label: string;
  /** Air temperature. */
  temperature: number;
  /** Rain or snow over the step, in mm. */
  rain?: number;
  /** Mean wind speed, in the unit of `windUnit`. */
  wind?: number;
  /** Gusts, same unit. */
  gust?: number;
  /** Where the wind comes from, in degrees: 0 north, 90 east. */
  direction?: number;
}
/** Temperature, rain and wind on one time axis: the line, the bars and an arrow for each step. */
export interface MeteogramSpec extends Base {
  type: 'meteogram';
  /** Colour of the main series. */
  color?: string;
  data: MeteogramStep[];
  /** ° by default. */
  unit?: string;
  /** km/h by default. */
  windUnit?: string;
  /** A second line: the temperature it feels like. */
  feels?: (number | null)[];
}

/** How often the wind blows from each direction, by speed class. */
export interface WindRoseSpec extends Base {
  type: 'windrose';
  /** Names of the speed classes, from calm to strong: "0–10 km/h"… */
  classes: string[];
  /** One row for each direction, clockwise from north: 8 or 16 of them. `values`: % of the time, one by class. */
  data: { direction: string; values: number[] }[];
  /** % of the time without wind, written in the middle. */
  calm?: number;
  colors?: string[];
  legend?: boolean | LegendOptions;
}

/** The path of the sun over a day, with the twilights, the daylight and where the sun stands now. */
export interface SunPathSpec extends Base {
  type: 'sunpath';
  /** "06:42". */
  sunrise: string;
  sunset: string;
  /** Start of civil dawn and end of civil dusk: the light before and after. */
  dawn?: string;
  dusk?: string;
  /** Height of the sun at noon, in degrees: written at the top of the arc. */
  noonAltitude?: number;
  /** Time of day to mark on the arc. */
  now?: string;
  moonrise?: string;
  moonset?: string;
  /** Daylight of the day before, in minutes: the change is written. */
  previous?: number;
}

/** Air pressure on the dial of a barometer, with the change of the last hours. */
export interface BarometerSpec extends Base {
  type: 'barometer';
  /** hPa at sea level. */
  value: number;
  /** The reading a few hours before: a second hand, and the tendency. */
  previous?: number;
  /** "3 h" by default: how long before `previous` was read. */
  since?: string;
  /** 950 and 1050 by default. */
  min?: number;
  max?: number;
  /** hPa by default. */
  unit?: string;
}

// Nature

/** Rings of a tree trunk, one for each year, as wide as the growth of that year. */
export interface TreeRingsSpec extends Base {
  type: 'treerings';
  /** From the oldest year to the last one. `width` in mm. */
  data: { year: number; width: number }[];
  /** Years to point at: a drought, a fire. */
  events?: { year: number; name: string }[];
}

/** Height of a river over time, with its flood levels. */
export interface RiverLevelSpec extends Base {
  type: 'riverlevel';
  /** Colour of the main series. */
  color?: string;
  data: { label: string; level: number | null }[];
  /** Flood levels, from the lowest: a dashed line and a band above each. */
  thresholds?: { name: string; value: number; color?: string }[];
  /** m by default. */
  unit?: string;
  /** Index of the first forecast step: drawn dashed. */
  forecastFrom?: number;
}

/** An air quality index on its bands, with the pollutants that make it. */
export interface AirQualitySpec extends Base {
  type: 'airquality';
  /** The index. */
  value: number;
  /** Bands of the index: upper bound, name and colour. The United States bands (0 to 500) by default. */
  bands?: { to: number; name: string; color?: string }[];
  /** Pollutants: their sub-index on the same scale, their concentration in the tooltip. */
  pollutants?: { name: string; index: number; value?: number; unit?: string }[];
}

export type SpeciesKind = 'bird' | 'butterfly' | 'fish' | 'mammal' | 'amphibian' | 'tree' | 'bee';
/** Counts of species from a survey, as rows of small figures, with the change since the last one. */
export interface SpeciesSpec extends Base {
  type: 'species';
  data: { name: string; kind: SpeciesKind; count: number; previous?: number; color?: string }[];
  /** How many each figure stands for: chosen to fit when missing. */
  each?: number;
  onItemClick?: (name: string) => void;
}

// Electricity

/** Power used over a day, with peak and off-peak hours and the price. */
export interface LoadCurveSpec extends Base {
  type: 'loadcurve';
  /** Colour of the main series. */
  color?: string;
  /** One value every `every` minutes from midnight (60 by default). */
  data: (number | null)[];
  every?: number;
  /** MW by default. */
  unit?: string;
  /** Price over the same steps, on a second scale. */
  price?: (number | null)[];
  /** €/MWh by default. */
  priceUnit?: string;
  /** Peak hours: ["07:00", "23:00"] pairs; the rest of the day is off-peak. */
  peak?: [string, string][];
}

export type PowerSource =
  'nuclear' | 'hydro' | 'wind' | 'solar' | 'gas' | 'coal' | 'oil' | 'bio' | 'imports' | 'storage' | 'other';
/** What makes the power of a grid over a day, source by source, with the demand on top. */
export interface GenerationMixSpec extends Base {
  type: 'genmix';
  /** One value every `every` minutes from `start`; `kind` gives the usual colour of the source. */
  sources: { name: string; kind?: PowerSource; data: (number | null)[]; color?: string }[];
  /** Total use: a line over the stack. */
  demand?: (number | null)[];
  every?: number;
  /** "00:00" by default. */
  start?: string;
  /** MW by default. */
  unit?: string;
  legend?: boolean | LegendOptions;
}

export type UnitState = 'running' | 'reduced' | 'stopped' | 'maintenance' | 'outage';
/** The units of power plants as tiles: their state and how much of their capacity they give. */
export interface PlantBoardSpec extends Base {
  type: 'plantboard';
  data: { name: string; site?: string; kind?: PowerSource; capacity: number; output: number; state: UnitState }[];
  /** MW by default. */
  unit?: string;
  onItemClick?: (name: string) => void;
}

/** The index of an electricity meter on rolling digits, and what was used since a reading. */
export interface PowerMeterSpec extends Base {
  type: 'powermeter';
  /** Colour of the main series. */
  color?: string;
  /** The index, in kWh. */
  value: number;
  /** An earlier index: the use since then. */
  previous?: number;
  /** "since 1 May"… */
  since?: string;
  /** Digits of the counter: 6 by default. */
  digits?: number;
  /** Registers of the tariffs: peak and off-peak… */
  registers?: { name: string; value: number }[];
  /** Power drawn now, in kW: the disc turns faster. */
  power?: number;
  /** kWh by default. */
  unit?: string;
}

/** A 24-hour dial of the tariff periods and their price, the use of each hour inside, and the hour now. */
export interface TariffClockSpec extends Base {
  type: 'tariffclock';
  /** Periods of the day: "22:00" to "06:00" crosses midnight. */
  periods: { from: string; to: string; name: string; price: number; color?: string }[];
  /** 24 values of use, one for each hour: bars inside the dial. */
  usage?: (number | null)[];
  /** "€/kWh" by default. */
  priceUnit?: string;
  /** "kWh" by default. */
  unit?: string;
  now?: string;
}

// Nuclear

/** The state of a reactor: rods, power, temperature and pressure on one panel. */
export interface ReactorSpec extends Base {
  type: 'reactor';
  /** % of the nominal power. */
  power: number;
  /** How far the control rods go into the core, in %. */
  rods: number;
  /** Coolant temperature, °C. */
  temperature?: number;
  /** Primary pressure, bar. */
  pressure?: number;
  /** Nominal electric power, MW: the power now is written in MW too. */
  nominal?: number;
  state?: 'running' | 'starting' | 'stopping' | 'shutdown' | 'refuelling';
  name?: string;
}

/** A dose rate of radiation on a logarithmic dial, with its bands and the dose added up. */
export interface DoseRateSpec extends Base {
  type: 'doserate';
  /** µSv/h. */
  value: number;
  /** Bands of the dial: upper bound in µSv/h, name, colour. Usual levels by default. */
  bands?: { to: number; name: string; color?: string }[];
  /** Dose added up, mSv. */
  total?: number;
  /** A limit for `total`, mSv: 1 by default (the yearly public limit). */
  limit?: number;
}

export type ReactorState = 'on' | 'reduced' | 'refuel' | 'planned' | 'forced';
/** Reactors of a fleet over weeks or months: running, refuelling, stopped, and the power available. */
export interface ReactorFleetSpec extends Base {
  type: 'reactorfleet';
  /** Colour of the main series. */
  color?: string;
  /** "W1", "Jan"… */
  periods: string[];
  /** One state for each period. `capacity` in MW. */
  data: { name: string; capacity: number; states: (ReactorState | null)[] }[];
  /** MW by default. */
  unit?: string;
}

// Oil and gas

/** Two crude oil prices and the gap between them. */
export interface CrudeSpreadSpec extends Base {
  type: 'crudespread';
  data: { label: string; first: number | null; second: number | null }[];
  /** ["Brent", "WTI"] by default. */
  names?: [string, string];
  /** $/bbl by default. */
  unit?: string;
}

/** Storage tanks seen from the side, filled to their level. */
export interface TankFarmSpec extends Base {
  type: 'tankfarm';
  /** `volume` and `capacity` in the unit (m³ by default). */
  data: { name: string; volume: number; capacity: number; product?: string; color?: string }[];
  unit?: string;
  /** Where the eye stands, in degrees. */
  view?: { azimuth?: number; elevation?: number };
  onItemClick?: (name: string) => void;
}

/** What a refinery makes from a barrel of crude: products drawn off a column, the light ones at the top. */
export interface RefinerySpec extends Base {
  type: 'refinery';
  /** From the lightest product to the heaviest; `share` in % of the volume. */
  data: { name: string; share: number; color?: string }[];
  /** Crude run, in `unit` (barrels a day by default): each share is written in it too. */
  input?: number;
  unit?: string;
}

/** How full the gas storage is over the year, against the range of past years and a target. */
export interface GasStorageSpec extends Base {
  type: 'gasstorage';
  /** Colour of the main series. */
  color?: string;
  /** "W1", "Jan"…: one for each value. */
  periods: string[];
  /** % full this year; null for the weeks to come. */
  data: (number | null)[];
  /** Lowest and highest of past years, same periods. */
  low?: (number | null)[];
  high?: (number | null)[];
  /** Mean of past years. */
  average?: (number | null)[];
  /** A filling target: % by a period. */
  target?: { period: string; value: number };
  /** "This year" by default. */
  name?: string;
}

/** Heating degree days against the normal, and the gas used with them. */
export interface DegreeDaysSpec extends Base {
  type: 'degreedays';
  /** Colour of the main series. */
  color?: string;
  data: { label: string; degreeDays: number; normal?: number; use?: number | null }[];
  /** kWh by default. */
  unit?: string;
  /** Base temperature, written in the legend: 18 °C by default. */
  base?: number;
}

export type EnergyThemeCharts =
  | MeteogramSpec
  | WindRoseSpec
  | SunPathSpec
  | BarometerSpec
  | TreeRingsSpec
  | RiverLevelSpec
  | AirQualitySpec
  | SpeciesSpec
  | LoadCurveSpec
  | GenerationMixSpec
  | PlantBoardSpec
  | PowerMeterSpec
  | TariffClockSpec
  | ReactorSpec
  | DoseRateSpec
  | ReactorFleetSpec
  | CrudeSpreadSpec
  | TankFarmSpec
  | RefinerySpec
  | GasStorageSpec
  | DegreeDaysSpec;
