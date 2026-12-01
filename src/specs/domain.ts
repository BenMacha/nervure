import type { Base } from '../types.ts';

export interface Player {
  name: string;
  number?: number;
  /** Address of a picture. */
  image?: string;
  color?: string;
}
export interface PitchTeam {
  name: string;
  /** From the back to the front, without the keeper: 4-3-3. */
  formation: string;
  /** The keeper first. */
  players: Player[];
  color?: string;
}
/** A sports ground with one or two teams, and what the ball did. */
export interface PitchSpec extends Base {
  type: 'pitch';
  sport?: 'football' | 'handball' | 'basketball';
  teams: PitchTeam[];
  /** The ball, from 0 to 100 along and across the ground. */
  path?: [number, number][];
}
export interface Runner {
  name: string;
  /** Laps done: 2.4 is in the third lap. */
  laps: number;
  image?: string;
  color?: string;
}
/** Runners on a circuit. */
export interface CircuitSpec extends Base {
  type: 'circuit';
  runners: Runner[];
  track?: 'oval' | 'city' | 'mountain';
  total?: number;
}
/** Bars that overtake one another, step after step. */
export interface BarRaceSpec extends Base {
  type: 'barrace';
  /** Name of each step: years, rounds… */
  steps: string[];
  series: { name: string; values: number[]; image?: string; color?: string }[];
  /** How many bars: a top 5, a top 10. */
  top?: number;
  /** Milliseconds for each step. */
  pace?: number;
}
/** A top 3, 5, 10… with pictures and changes of rank. */
export interface RankingSpec extends Base {
  type: 'ranking';
  data: { name: string; value: number; previousRank?: number; image?: string; detail?: string; color?: string }[];
  top?: number;
  unit?: string;
}
export interface PodiumSpec extends Base {
  type: 'podium';
  /** First, second, third. */
  data: { name: string; value?: number; image?: string; color?: string }[];
  unit?: string;
}
/** Matches of a tournament, the first round first. */
export interface BracketSpec extends Base {
  type: 'bracket';
  rounds: { name?: string; matches: { home: string; away: string; score?: [number, number] }[] }[];
}
export type OrganName = 'brain' | 'lungs' | 'heart' | 'liver' | 'stomach' | 'kidneys' | 'intestines' | 'bladder';
/** Figures on the organs of a body. A picture to explain, not a medical tool. */
export interface BodySpec extends Base {
  type: 'body';
  values: Partial<Record<OrganName, number>>;
  labels?: Partial<Record<OrganName, string>>;
  max?: number;
  color?: string;
  onOrganClick?: (organ: OrganName) => void;
}
/** One organ, that lives: the heart beats, the lungs breathe. */
export interface OrganSpec extends Base {
  type: 'organ';
  organ: 'heart' | 'lungs' | 'brain' | 'stomach' | 'liver' | 'kidneys';
  value?: number;
  unit?: string;
  /** Beats or breaths by minute. */
  rate?: number;
  color?: string;
}
/** A heartbeat on paper. */
export interface EcgSpec extends Base {
  type: 'ecg';
  /** Beats by minute. */
  rate: number;
  color?: string;
  /** Your own measures, instead of a drawn beat. */
  data?: number[];
}
export interface Room {
  name: string;
  /** Left, top, width and depth, in metres. */
  x: number;
  y: number;
  width: number;
  depth: number;
  value?: number;
  color?: string;
}
/** The rooms of a home, at scale. */
export interface FloorPlanSpec extends Base {
  type: 'floorplan';
  rooms: Room[];
  /** Writes the area of each room. */
  area?: boolean;
  unit?: string;
  onRoomClick?: (name: string) => void;
}
/** A building, floor by floor: free, let, sold… */
export interface BuildingSpec extends Base {
  type: 'building';
  /** From the top floor to the ground. */
  floors: { name: string; units: { name: string; state: string }[] }[];
  /** Colour of each state. */
  colors?: Record<string, string>;
  onUnitClick?: (name: string) => void;
}
/** Tables of a room, with their seats. */
export interface TablesSpec extends Base {
  type: 'tables';
  /** Places from 0 to 100. */
  tables: { name: string; x: number; y: number; seats: number; state: string; round?: boolean; detail?: string }[];
  colors?: Record<string, string>;
  onTableClick?: (name: string) => void;
}
/** Seats in half circles. */
export interface ParliamentSpec extends Base {
  type: 'parliament';
  data: { name: string; seats: number; color?: string }[];
}
export type DomainCharts =
  | PitchSpec
  | CircuitSpec
  | BarRaceSpec
  | RankingSpec
  | PodiumSpec
  | BracketSpec
  | BodySpec
  | OrganSpec
  | EcgSpec
  | FloorPlanSpec
  | BuildingSpec
  | TablesSpec
  | ParliamentSpec
  | RingsSpec
  | BatterySpec
  | WeatherSpec
  | LeagueSpec
  | HypnogramSpec
  | ElevationSpec
  | SeatMapSpec
  | MoonSpec;

/** Rings that close when a goal is reached; a second lap shows what goes beyond. */
export interface RingsSpec extends Base {
  type: 'rings';
  /** From the outer ring to the inner one. */
  data: { name: string; value: number; goal: number; unit?: string; color?: string }[];
}
/** One battery or several, with their charge. */
export interface BatterySpec extends Base {
  type: 'battery';
  /** `level` from 0 to 100. */
  data: { name: string; level: number; charging?: boolean; detail?: string; color?: string }[];
}
export type WeatherIcon = 'sun' | 'partly' | 'cloud' | 'rain' | 'snow' | 'storm' | 'fog';
/** Days or hours of a forecast: sky, temperatures and the chance of rain. */
export interface WeatherSpec extends Base {
  type: 'weather';
  data: { label: string; icon: WeatherIcon; max: number; min?: number; rain?: number }[];
  /** After each temperature: ° by default. */
  unit?: string;
}
/** A league table, sorted by points. */
export interface LeagueSpec extends Base {
  type: 'league';
  teams: {
    name: string;
    won: number;
    drawn: number;
    lost: number;
    /** Goals scored and let in. */
    for?: number;
    against?: number;
    /** Counted from the results when missing: 3 for a win, 1 for a draw. */
    points?: number;
    /** The last results, the oldest first. */
    form?: ('W' | 'D' | 'L')[];
    color?: string;
  }[];
  /** Ranks from `from` to `to`: promotion, cups, relegation. */
  zones?: { from: number; to: number; label: string; color?: string }[];
  onTeamClick?: (name: string) => void;
}
export type SleepStage = 'awake' | 'rem' | 'light' | 'deep';
/** The stages of a night of sleep. */
export interface HypnogramSpec extends Base {
  type: 'hypnogram';
  /** In order; each stage lasts `minutes`. */
  data: { stage: SleepStage; minutes: number }[];
  /** Time of the first stage, "23:10". */
  start?: string;
  /** Name of each stage in another language. */
  labels?: Partial<Record<SleepStage, string>>;
}
/** The profile of a route, coloured by its slope. */
export interface ElevationSpec extends Base {
  type: 'elevation';
  /** `distance` in kilometres from the start, `elevation` in metres. `label` names a peak or a pass. */
  data: { distance: number; elevation: number; label?: string }[];
}
export type SeatState = 'free' | 'taken' | 'selected' | 'accessible';
/** A plane, a cinema or a theatre, seat by seat. */
export interface SeatMapSpec extends Base {
  type: 'seatmap';
  layout?: 'plane' | 'theatre';
  /** From the front. `null` is an aisle. */
  rows: { name: string; seats: ({ id?: string; state?: SeatState; category?: string } | null)[] }[];
  /** Price categories, by name. */
  categories?: { name: string; price?: number; color?: string }[];
  /** Called with the id of a seat; `row name` + `number` by default: "C4". */
  onSeatClick?: (id: string) => void;
}
/** The phases of the moon over a month, computed from the dates. */
export interface MoonSpec extends Base {
  type: 'moon';
  /** "2026-12". */
  month: string;
  /** The lit side is mirrored south of the equator. */
  hemisphere?: 'north' | 'south';
  /** 1 for Monday (default), 0 for Sunday. */
  firstDay?: 0 | 1;
}
