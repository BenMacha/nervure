import type { Base, TreeNode } from '../types.ts';

export type FlowShape = 'box' | 'round' | 'diamond' | 'circle' | 'data' | 'hexagon';
export interface FlowchartSpec extends Base {
  type: 'flowchart';
  nodes: { id: string; label: string; shape?: FlowShape; color?: string }[];
  links: { from: string; to: string; label?: string; dashed?: boolean }[];
  direction?: 'down' | 'right';
  onNodeClick?: (id: string) => void;
}
export interface OrgNode extends TreeNode {
  role?: string;
  children?: OrgNode[];
}
export interface OrgChartSpec extends Base {
  type: 'orgchart';
  root: OrgNode;
}
export interface MindMapSpec extends Base {
  type: 'mindmap';
  root: TreeNode;
}
export interface SequenceSpec extends Base {
  type: 'sequence';
  actors: string[];
  messages: { from: string; to: string; text: string; /** An answer. */ dashed?: boolean }[];
}
export interface ErSpec extends Base {
  type: 'er';
  entities: { name: string; fields: string[]; color?: string }[];
  relations: { from: string; to: string; label?: string }[];
}
export interface QuadrantSpec extends Base {
  type: 'quadrant';
  /** From the top left, clockwise. */ zones: [string, string, string, string];
  data: { name: string; x: number; y: number; color?: string }[];
  xLabel?: string;
  yLabel?: string;
  /** Ends of the horizontal axis, such as [0, 1]: the lines between the zones cross at its middle. From the data by default. */
  xRange?: [number, number];
  /** Ends of the vertical axis; from the data by default. */
  yRange?: [number, number];
}
export interface FishboneSpec extends Base {
  type: 'fishbone';
  effect: string;
  causes: { name: string; items: string[]; color?: string }[];
}
export interface CycleSpec extends Base {
  type: 'cycle';
  steps: string[];
  center?: string;
}
/** Levels of a triangle, the top first. */
export interface TriangleSpec extends Base {
  type: 'triangle';
  data: { name: string; value?: number; color?: string }[];
  inverted?: boolean;
}
export interface StepsSpec extends Base {
  type: 'steps';
  data: { name: string; text?: string; color?: string }[];
  /** Steps already done. */ done?: number;
}
export interface EventsSpec extends Base {
  type: 'events';
  data: { date: string; text: string; color?: string }[];
}
/** A board of columns and cards; `limit` marks a column holding too much work. */
export interface KanbanSpec extends Base {
  type: 'kanban';
  columns: {
    name: string;
    color?: string;
    /** Most cards wanted in the column: the count turns red beyond. */
    limit?: number;
    cards: { title: string; tag?: string; owner?: string; color?: string }[];
  }[];
}
export type DiagramCharts =
  | FlowchartSpec
  | OrgChartSpec
  | MindMapSpec
  | SequenceSpec
  | ErSpec
  | QuadrantSpec
  | FishboneSpec
  | CycleSpec
  | TriangleSpec
  | StepsSpec
  | EventsSpec
  | KanbanSpec
  // diagrams, batch D
  | SwimlaneSpec
  | JourneySpec
  | PyramidSpec
  | DecisionSpec
  | RoadmapSpec
  | SwotSpec
  | WbsSpec;

// Diagrams, batch D.
/** A process across the people who do it: one band per lane, steps in their lane, arrows between them. */
export interface SwimlaneSpec extends Base {
  type: 'swimlane';
  lanes: string[];
  steps: { id: string; label: string; lane: string; shape?: 'box' | 'round' | 'diamond'; color?: string }[];
  links: { from: string; to: string; label?: string }[];
}
/** Stages of a customer journey, what the customer meets at each one, and how they feel. */
export interface JourneySpec extends Base {
  type: 'journey';
  stages: { name: string; touchpoints?: string[]; /** How the customer feels. */ score: number; note?: string }[];
  /** Range of the scores: 1 to 5 by default. */
  min?: number;
  max?: number;
}
/** Levels from the narrow top to the wide base, each with its value and its share. */
export interface PyramidSpec extends Base {
  type: 'pyramid';
  data: { name: string; value?: number; text?: string; color?: string }[];
  /** Height of each level: the same for all (default), or as large as its value. */
  heights?: 'equal' | 'value';
}
/** A node of a decision tree. A branch with `probability` leaves a chance node; an end has a `value`. */
export interface DecisionNode {
  name: string;
  kind?: 'decision' | 'chance' | 'end';
  /** Chance of this branch, from 0 to 1. */
  probability?: number;
  /** Paid when this branch is taken. */
  cost?: number;
  value?: number;
  children?: DecisionNode[];
}
/** Decisions (squares), chances (circles) and outcomes; the best choice is drawn bold. */
export interface DecisionSpec extends Base {
  type: 'decision';
  root: DecisionNode;
}
export type RoadmapStatus = 'done' | 'doing' | 'planned' | 'risk';
/** Themes in rows and work on periods; `start`, `end` and `now` count periods from 0, halves included. */
export interface RoadmapSpec extends Base {
  type: 'roadmap';
  periods: string[];
  themes: string[];
  items: { theme: string; name: string; start: number; end: number; status?: RoadmapStatus; color?: string }[];
  now?: number;
  /** Names of the statuses in the legend. */
  statusLabels?: Partial<Record<RoadmapStatus, string>>;
}
/** Strengths, weaknesses, opportunities and threats. */
export interface SwotSpec extends Base {
  type: 'swot';
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  /** Titles of the four boxes, in that order. */
  labels?: [string, string, string, string];
}
export interface WbsNode {
  name: string;
  color?: string;
  /** Share done, from 0 to 1. */
  done?: number;
  children?: WbsNode[];
}
/** The work of a project broken down, from the top, with its codes (1, 1.1, 1.2…). */
export interface WbsSpec extends Base {
  type: 'wbs';
  root: WbsNode;
}
