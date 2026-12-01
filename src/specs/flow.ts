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
  SankeySpec | ArcSpec | NetworkSpec | PipelineSpec | TunnelSpec | SunburstSpec | IcicleSpec | DendrogramSpec;
