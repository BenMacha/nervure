import type { Base } from '../types.ts';

/** A team or a player facing another. */
export interface Side {
  name: string;
  color?: string;
}
export interface Shot {
  /** Across the pitch, from 0 (left touchline, facing the goal) to 100. */
  x: number;
  /** From the goal line attacked (0) to the half-way line (50). */
  y: number;
  /** Expected goals, from 0 to 1: the size of the circle. */
  xg: number;
  result: 'goal' | 'saved' | 'missed' | 'blocked';
  player?: string;
  minute?: number;
  id?: string;
}
/** Shots of a team on half a pitch: a circle as large as its chance of a goal, filled when it went in. */
export interface ShotMapSpec extends Base {
  type: 'shotmap';
  shots: Shot[];
  team?: string;
  color?: string;
  onItemClick?: (id: string) => void;
}
/** Passes between the players of a team, each one at the average place where he touched the ball. */
export interface PassMapSpec extends Base {
  type: 'passmap';
  /** `x` from the own goal (0) to the goal attacked (100), `y` across, both from 0 to 100. */
  players: { id: string; name: string; number?: number; x: number; y: number; touches?: number }[];
  /** Passes from one player to another; both ways are added on one link. */
  passes: { from: string; to: string; count: number }[];
  /** Links with fewer passes are not drawn: 3 by default. */
  min?: number;
  team?: string;
  color?: string;
  onItemClick?: (id: string) => void;
}
/** Where one player touched the ball, as a heat map on the pitch. */
export interface TouchMapSpec extends Base {
  type: 'touchmap';
  /** Each touch: along, from the own goal (0) to the goal attacked (100), and across. */
  touches: [number, number][];
  player?: string;
  /** Cells along the pitch: 12 by default. */
  cells?: number;
}
/** Basketball shots on half a court, made or missed, with the success of each zone. */
export interface ShotChartSpec extends Base {
  type: 'shotchart';
  /** `x` across the court, from 0 to 100; `y` from the baseline (0) to the half-way line (100). */
  shots: { x: number; y: number; made: boolean; player?: string; id?: string }[];
  /** Success by zone; true by default. */
  zones?: boolean;
  color?: string;
  onItemClick?: (id: string) => void;
}
/** A tennis match: games of each set, tie-breaks, who serves, and statistics. */
export interface TennisSpec extends Base {
  type: 'tennis';
  players: [Side & { seed?: number }, Side & { seed?: number }];
  /** Games of each set: [first player, second player]. */
  sets: [number, number][];
  /** Points of the loser of each tie-break, or null. */
  tiebreaks?: (number | null)[];
  /** 0 or 1: the player serving, while the match goes on. */
  serving?: 0 | 1;
  /** Finished: the winner gets a tick. True by default. */
  finished?: boolean;
  stats?: { name: string; values: [number, number]; unit?: string; lowerIsBetter?: boolean }[];
}
/** Where the serves of a player landed in the service boxes. */
export interface ServeSpec extends Base {
  type: 'serve';
  /** `x` across the singles court seen by the server, from 0 to 100; `y` from the net (0) to the baseline (100). */
  serves: {
    x: number;
    y: number;
    result: 'ace' | 'won' | 'lost' | 'fault';
    /** Serving to the right (deuce) or the left (advantage) box. Read from `x` when missing. */
    side?: 'deuce' | 'ad';
    speed?: number;
  }[];
  player?: string;
  /** km/h by default. */
  unit?: string;
}
/** A swimming race: one lane each, splits at each wall, places and gaps. */
export interface SwimRaceSpec extends Base {
  type: 'swimrace';
  /** `splits`: seconds at each wall, added up (the last one is the final time). */
  swimmers: { name: string; lane?: number; splits: number[]; detail?: string; color?: string }[];
  /** Length of the pool in metres: 50 by default. */
  pool?: number;
}
/** A race on an athletics track, seen from above: staggered starts, lanes and places. */
export interface TrackRaceSpec extends Base {
  type: 'trackrace';
  runners: { name: string; lane: number; time?: number; detail?: string; color?: string }[];
  /** Metres: 200, 400 (default), 800… */
  distance?: number;
  /** Lanes drawn: 8 by default. */
  lanes?: number;
}
export type ClimbCategory = 'HC' | 1 | 2 | 3 | 4;
/** The profile of a cycling stage: climbs and their category, sprints and feed zones. */
export interface StageProfileSpec extends Base {
  type: 'stageprofile';
  /** `distance` in km from the start, `elevation` in metres. */
  data: { distance: number; elevation: number }[];
  /** `at`: km of the summit; `length` in km and `grade` in %. */
  climbs?: { name: string; at: number; category: ClimbCategory; length?: number; grade?: number }[];
  sprints?: { at: number; name?: string }[];
  feeds?: { at: number; length?: number }[];
  start?: string;
  finish?: string;
  color?: string;
}
/** A golf scorecard: strokes on each hole, marked against the par. */
export interface GolfSpec extends Base {
  type: 'golf';
  /** Par of each hole: 9 or 18 holes. */
  par: number[];
  players: { name: string; strokes: (number | null)[]; color?: string }[];
}
/** Splits of a run against a target pace: faster above the line, slower under it. */
export interface SplitsSpec extends Base {
  type: 'splits';
  /** Seconds taken by each segment. */
  splits: number[];
  /** Length of a segment: 1 by default. */
  segment?: number;
  /** Seconds for one unit of distance; the average pace by default. */
  target?: number;
  /** 'km' by default. */
  unit?: string;
}
export type MatchEventKind = 'goal' | 'penalty' | 'owngoal' | 'miss' | 'yellow' | 'red' | 'sub';
/** What happened in a match, minute by minute: goals, cards, changes. */
export interface MatchLineSpec extends Base {
  type: 'matchline';
  home: Side;
  away: Side;
  events: { minute: number; team: 'home' | 'away'; kind: MatchEventKind; player: string; detail?: string }[];
  /** Minutes of the match: 90 by default. */
  length?: number;
}
/** The percentiles of a player against his peers, one slice for each figure. */
export interface PizzaSpec extends Base {
  type: 'pizza';
  /** `value` from 0 to 100; `raw` is the real figure, written in the tooltip. */
  data: { name: string; value: number; group?: string; raw?: string }[];
  player?: string;
  /** Colour of each group. */
  colors?: Record<string, string>;
}
/** Two teams face to face, figure by figure. */
export interface FaceOffSpec extends Base {
  type: 'faceoff';
  home: Side;
  away: Side;
  stats: { name: string; home: number; away: number; unit?: string; lowerIsBetter?: boolean }[];
}
/** The chances of each result as a match goes on, with its goals. */
export interface WinProbSpec extends Base {
  type: 'winprob';
  home: Side;
  away: Side;
  /** `home` and `away` from 0 to 1; the rest is a draw. */
  data: { minute: number; home: number; away: number }[];
  events?: { minute: number; team: 'home' | 'away'; label: string }[];
  length?: number;
}
/** The cards of the judges of a fight, round by round, and the decision. */
export interface FightCardSpec extends Base {
  type: 'fightcard';
  fighters: [Side, Side];
  judges: { name: string; rounds: [number, number][] }[];
}
/** The evaluation of a chess game, move by move: above the middle White is better. */
export interface ChessEvalSpec extends Base {
  type: 'chesseval';
  /** Pawns after each half-move, seen by White; 100 or more is a mate. */
  evals: number[];
  /** The moves, as written on the score sheet. */
  moves?: string[];
  white?: string;
  black?: string;
  onItemClick?: (ply: string) => void;
}
/** A medal table: gold, then silver, then bronze. */
export interface MedalsSpec extends Base {
  type: 'medals';
  data: { name: string; gold: number; silver: number; bronze: number; color?: string }[];
  /** Order by gold first (default) or by the total. */
  sort?: 'gold' | 'total';
  top?: number;
  onItemClick?: (name: string) => void;
}
export type SportCharts =
  | ShotMapSpec
  | PassMapSpec
  | TouchMapSpec
  | ShotChartSpec
  | TennisSpec
  | ServeSpec
  | SwimRaceSpec
  | TrackRaceSpec
  | StageProfileSpec
  | GolfSpec
  | SplitsSpec
  | MatchLineSpec
  | PizzaSpec
  | FaceOffSpec
  | WinProbSpec
  | FightCardSpec
  | ChessEvalSpec
  | MedalsSpec;
