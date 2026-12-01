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
  | KanbanSpec;
