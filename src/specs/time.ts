import type { Base } from '../types.ts';

/** Time spiral: one turn per period, so that the same season of each period lines up. */
export interface SpiralSpec extends Base {
  type: 'spiral';
  data: { label: string; value: number }[];
  /** Values in one turn: 12 months, 52 weeks, 7 days; 12 by default. */
  period?: number;
  /** Names around the spiral, one for each step of a turn: the months. */
  steps?: string[];
  /** Names of the turns, written where each one starts: the years. The first label of the turn by default. */
  turns?: string[];
  color?: string;
}
export interface GanttTask {
  id: string;
  name: string;
  /** A time in milliseconds or a date such as '2026-03-01'. */
  start: number | string;
  /** No end, or the start again: a milestone. */
  end?: number | string;
  /** Share done, from 0 to 1. */
  progress?: number;
  /** Tasks that must end before this one starts. */
  after?: string[];
  color?: string;
}
/** Gantt chart: tasks on a calendar, arrows from a task to the ones waiting for it, milestones and today. */
export interface GanttSpec extends Base {
  type: 'gantt';
  tasks: GanttTask[];
  /** A line at this date. */
  today?: number | string;
  todayLabel?: string;
  labelWidth?: number;
  formatDate?: (t: number) => string;
  onItemClick?: (id: string) => void;
}
export interface Milestone {
  date: string;
  title: string;
  text?: string;
  color?: string;
  /** Reached: a full dot; to come: an empty one. */
  done?: boolean;
}
/** Milestones down a line, their cards on one side then the other. */
export interface MilestonesSpec extends Base {
  type: 'milestones';
  data: Milestone[];
}
export interface ClockSeries {
  name: string;
  /** 24 values, from midnight. */
  data: (number | null)[];
  color?: string;
}
/** A day around a clock face: one bar for each hour, and a second series beside it. */
export interface ClockSpec extends Base {
  type: 'clock';
  series: ClockSeries[];
}
export type TimeCharts = SpiralSpec | GanttSpec | MilestonesSpec | ClockSpec;
