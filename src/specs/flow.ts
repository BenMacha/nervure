import type { Base, Item, TreeNode } from '../types.ts';

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}
export interface SankeySpec extends Base {
  type: 'sankey';
  links: SankeyLink[];
  colors?: Record<string, string>;
}
export interface ArcSpec extends Base {
  type: 'arc';
  links: SankeyLink[];
  colors?: Record<string, string>;
}
export interface NetworkSpec extends Base {
  type: 'network';
  nodes: { id: string; label?: string; value?: number; group?: string; color?: string }[];
  links: { source: string; target: string; value?: number }[];
  onNodeClick?: (id: string) => void;
}
/** Pipes from stage to stage; what is lost leaks out. */
export interface PipelineSpec extends Base {
  type: 'pipeline';
  data: Item[];
  /** Moves the flow without end. */ flow?: boolean;
}
/** Steps seen from inside, the largest in front. */
export interface TunnelSpec extends Base {
  type: 'tunnel';
  data: Item[];
  shape?: 'round' | 'square';
}
/** A leaf needs a `value`; a branch is the sum of its children. */
export interface SunburstNode {
  name: string;
  value?: number;
  color?: string;
  children?: SunburstNode[];
}
export interface SunburstSpec extends Base {
  type: 'sunburst';
  data: SunburstNode[];
  center?: string;
}
export interface IcicleSpec extends Base {
  type: 'icicle';
  data: SunburstNode[];
}
export interface DendrogramSpec extends Base {
  type: 'dendrogram';
  root: TreeNode;
}
export type FlowCharts =
  | SankeySpec
  | ArcSpec
  | NetworkSpec
  | PipelineSpec
  | TunnelSpec
  | SunburstSpec
  | IcicleSpec
  | DendrogramSpec
  // flow and hierarchy, batch D
  | AlluvialSpec
  | CirclePackSpec
  | AdjacencySpec
  | TidyTreeSpec;

// Flow and hierarchy, batch D.
/** Stages in columns, the same items in each: ribbons show how they move from one category to another. */
export interface AlluvialSpec extends Base {
  type: 'alluvial';
  stages: string[];
  /** A group of items: its category at each stage, in the order of `stages`, and how many they are. */
  flows: { path: string[]; value: number }[];
  colors?: Record<string, string>;
}
/** Circles inside circles; a click on a group zooms into it, a click on its edge comes back. */
export interface CirclePackSpec extends Base {
  type: 'circlepack';
  data: SunburstNode[];
}
/** A network as a grid: one row and one column per node, a cell per link. */
export interface AdjacencySpec extends Base {
  type: 'adjacency';
  nodes: { id: string; label?: string; group?: string; color?: string }[];
  links: { source: string; target: string; value?: number }[];
  /** Nodes of a group side by side (default), by name, by number of links, or as given. */
  order?: 'group' | 'name' | 'links' | 'none';
  /** A link from A to B does not fill the cell of B to A. */
  directed?: boolean;
}
/** A tree from left to right, its branches packed close; a click on a node folds or unfolds it. */
export interface TidyTreeSpec extends Base {
  type: 'tidytree';
  root: TreeNode;
  /** Levels open at first; deeper branches start folded. */
  open?: number;
}
