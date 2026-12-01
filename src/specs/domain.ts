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
  | ParliamentSpec;
