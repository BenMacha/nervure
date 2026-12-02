import type { Base, Item, LegendOptions } from '../types.ts';
import type { FeatureCollection, Topology } from './map.ts';

/** What every chart of the 3D family takes (`import 'nervure/3d'`, or cdn/nervure.3d.min.js after nervure.min.js). */
export interface Base3D extends Base {
  /** Where the eye stands, in degrees: `azimuth` turns around the vertical axis, `elevation` rises from the floor (0) to straight above (90). */
  view?: { azimuth?: number; elevation?: number };
  /** Drag the chart, or focus its turn button and use the arrow keys, to turn the view. Home on the button goes back to `view`. */
  rotate?: boolean;
}
/** A pie with a thickness, seen from above. */
export interface Pie3DSpec extends Base3D {
  type: 'pie3d';
  data: Item[];
  /** Slices pulled out of the pie: names or indexes. */
  explode?: (string | number)[];
  /** Thickness, as a share of the radius: 0.18 by default. */
  depth?: number;
  /** Names and shares outside the pie, with a line to their slice: true by default when there is room. */
  labels?: boolean;
  legend?: boolean | LegendOptions;
  onItemClick?: (id: string) => void;
}
/** A ring with a thickness, seen from above. */
export interface Donut3DSpec extends Base3D {
  type: 'donut3d';
  data: Item[];
  /** Size of the hole, as a share of the radius: 0.55 by default. */
  hole?: number;
  /** Slices pulled out of the ring: names or indexes. */
  explode?: (string | number)[];
  /** Thickness, as a share of the radius: 0.18 by default. */
  depth?: number;
  labels?: boolean;
  legend?: boolean | LegendOptions;
  onItemClick?: (id: string) => void;
}
export interface Series3D {
  name: string;
  data: (number | null)[];
  color?: string;
}
/** Columns standing on a floor, the series side by side in each category, with a grid on the back walls. */
export interface Columns3DSpec extends Base3D {
  type: 'columns3d';
  categories: string[];
  series: Series3D[];
  /** `box` by default. */
  shape?: 'box' | 'cylinder' | 'cone' | 'pyramid';
  /** Share of a category taken by its columns, from 0.2 to 1: 0.7 by default. */
  width?: number;
  /** Lowest and highest value of the vertical axis. */
  min?: number;
  max?: number;
  legend?: boolean | LegendOptions;
}
/** Stacked columns standing on a floor; `percent` makes every column 100 % high. */
export interface Stacked3DSpec extends Base3D {
  type: 'stacked3d';
  categories: string[];
  series: Series3D[];
  shape?: 'box' | 'cylinder';
  percent?: boolean;
  width?: number;
  max?: number;
  legend?: boolean | LegendOptions;
}
/** Areas of several series as ribbons, one behind the other. */
export interface Ribbon3DSpec extends Base3D {
  type: 'ribbon3d';
  categories: string[];
  series: Series3D[];
  /** Depth of a ribbon, as a share of the room between two ribbons: 0.6 by default. */
  thickness?: number;
  /** Straight lines between the points (default) or smooth ones. */
  curve?: 'linear' | 'smooth';
  min?: number;
  max?: number;
  legend?: boolean | LegendOptions;
}
/** A surface over a grid: `z[row][column]`, coloured by height. */
export interface Surface3DSpec extends Base3D {
  type: 'surface3d';
  /** Heights, one row for each `y`, one value for each `x`; null leaves a hole. */
  z: (number | null)[][];
  /** Names of the columns of `z`, along the width. */
  x?: string[];
  /** Names of the rows of `z`, along the depth. */
  y?: string[];
  /** Colours from the lowest to the highest value. */
  colors?: string[];
  /** Lines only, without filled faces. */
  wireframe?: boolean;
  /** Names of the three axes. */
  titles?: { x?: string; y?: string; z?: string };
}
export interface Point3D {
  x: number;
  y: number;
  z: number;
  /** Third value, read as the size of the point. */
  size?: number;
  label?: string;
}
/** Points in a box with three axes. */
export interface Scatter3DSpec extends Base3D {
  type: 'scatter3d';
  series: { name: string; color?: string; data: Point3D[] }[];
  /** A thin line from each point down to the floor, with its shadow. */
  drops?: boolean;
  /** Radius of the smallest and largest point, in pixels, when they have a `size`: [3, 14] by default. */
  radius?: [number, number];
  titles?: { x?: string; y?: string; z?: string };
  legend?: boolean | LegendOptions;
}
/** A pyramid cut into layers; the first item is at the top. */
export interface Pyramid3DSpec extends Base3D {
  type: 'pyramid3d';
  data: Item[];
  /** `value`: each layer as high as its value (default). `equal`: layers of the same height. */
  sizing?: 'value' | 'equal';
  /** Square (default) or round. */
  shape?: 'square' | 'round';
  /** Room between two layers, as a share of the height: 0.02 by default. */
  gap?: number;
  onItemClick?: (id: string) => void;
}
/** A funnel of layers as wide as their value; the first item is at the top. */
export interface Funnel3DSpec extends Base3D {
  type: 'funnel3d';
  data: Item[];
  /** Round (default) or square. */
  shape?: 'square' | 'round';
  gap?: number;
  onItemClick?: (id: string) => void;
}
/** Places of a map raised as high as their value. */
export interface Map3DSpec extends Base3D {
  type: 'map3d';
  /** GeoJSON or TopoJSON. nervure ships no map data: `loadMap` fetches its files. */
  geo: FeatureCollection | Topology;
  object?: string;
  /** Value of each place, by `key`. */
  values: Record<string, number | null>;
  /** Property that identifies a place; its `id` by default. */
  key?: string;
  /** Property shown as its name. */
  nameKey?: string;
  /** Colour of the highest value, or a list from the lowest to the highest. */
  color?: string | string[];
  /** Height of the highest place, as a share of the longer side of the map: 0.12 by default. */
  height?: number;
  onFeatureClick?: (id: string) => void;
}

export type ThreeDCharts =
  | Pie3DSpec
  | Donut3DSpec
  | Columns3DSpec
  | Stacked3DSpec
  | Ribbon3DSpec
  | Surface3DSpec
  | Scatter3DSpec
  | Pyramid3DSpec
  | Funnel3DSpec
  | Map3DSpec;
