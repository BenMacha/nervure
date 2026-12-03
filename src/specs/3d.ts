import type { Base, Item, LegendOptions } from '../types.ts';
import type { FeatureCollection, Topology } from './map.ts';

/** What every chart of the 3D family takes (`import '@nervure/chart/3d'`, or cdn/nervure.3d.min.js after nervure.min.js). */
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

/** Bubbles in a box with three axes, as large as a fourth value, shaded like balls. */
export interface Bubbles3DSpec extends Base3D {
  type: 'bubbles3d';
  /** `size` of each point is the fourth value: the area of its bubble follows it. */
  series: { name: string; color?: string; data: Point3D[] }[];
  /** Radius of the smallest and largest bubble, in pixels: [4, 24] by default. */
  radius?: [number, number];
  /** The shadow of each bubble on the floor: true by default. */
  shadows?: boolean;
  titles?: { x?: string; y?: string; z?: string };
  legend?: boolean | LegendOptions;
}
/** Areas as solid layers filled down to the floor, one behind the other, or stacked into one block. */
export interface Area3DSpec extends Base3D {
  type: 'area3d';
  categories: string[];
  series: Series3D[];
  /** The series piled up in one block instead of one behind the other. */
  stacked?: boolean;
  /** With `stacked`, every category is 100 % high. */
  percent?: boolean;
  /** Depth of a layer, as a share of the room between two layers: 0.55 by default. */
  thickness?: number;
  min?: number;
  max?: number;
  legend?: boolean | LegendOptions;
}
/** A path through a box with three axes, with its shadow on the floor. */
export interface Line3DSpec extends Base3D {
  type: 'line3d';
  /** The points of each path, in their order. */
  series: { name: string; color?: string; data: Point3D[] }[];
  /** A ball at each point: true by default. */
  markers?: boolean;
  /** The path drawn again on the floor: true by default. */
  shadow?: boolean;
  /** A thin line from each point down to the floor. */
  drops?: boolean;
  titles?: { x?: string; y?: string; z?: string };
  legend?: boolean | LegendOptions;
}
/** Columns on a grid of two kinds of categories, as high as `z[row][column]`, coloured by height. */
export interface Histogram3DSpec extends Base3D {
  type: 'histogram3d';
  /** One row for each `y`, one value for each `x`; null leaves the cell empty. */
  z: (number | null)[][];
  /** Names of the columns of `z`, along the width. */
  x?: string[];
  /** Names of the rows of `z`, along the depth. */
  y?: string[];
  /** Colours from the lowest to the highest value. */
  colors?: string[];
  /** Share of a cell taken by its column, from 0.2 to 1: 0.7 by default. */
  width?: number;
  titles?: { x?: string; y?: string; z?: string };
}
/** Steps that rise and fall from one total to the next, as blocks. */
export interface Waterfall3DSpec extends Base3D {
  type: 'waterfall3d';
  /** A step adds its value to the running total; a `total` stands from the floor at its own value. */
  data: { name: string; value: number; total?: boolean; color?: string }[];
  up?: string;
  down?: string;
  totalColor?: string;
  /** Share of a category taken by its block, from 0.2 to 1: 0.6 by default. */
  width?: number;
  /** Lines from the top of a block to the next: true by default. */
  connectors?: boolean;
  legend?: boolean | LegendOptions;
}
/** A dial with a thick ring, a bevel and a needle. */
export interface Gauge3DSpec extends Base3D {
  type: 'gauge3d';
  value: number;
  /** 0 by default. */
  min?: number;
  /** 100 by default. */
  max?: number;
  color?: string;
  /** Parts of the ring in their own colour, each up to its `to`. */
  bands?: { to: number; color?: string; name?: string }[];
  /** A mark on the ring. */
  target?: number;
  name?: string;
  unit?: string;
}
/** Tanks side by side, filled up to their value. */
export interface Cylinder3DSpec extends Base3D {
  type: 'cylinder3d';
  /** `max` of an item is the size of its tank. */
  data: (Item & { max?: number })[];
  /** Size of the tanks that give none: the largest value by default. */
  max?: number;
  unit?: string;
  onItemClick?: (id: string) => void;
}
/** A cone cut into slices; the first item is at the top. */
export interface Cone3DSpec extends Base3D {
  type: 'cone3d';
  data: Item[];
  /** `volume`: each slice holds a share of the cone as large as its value (default). `height`: each slice as high as its value. `equal`: slices of the same height. */
  sizing?: 'volume' | 'height' | 'equal';
  /** Where the point of the cone is: `top` (default) or `bottom`. */
  apex?: 'top' | 'bottom';
  gap?: number;
  onItemClick?: (id: string) => void;
}
/** Wedges of the same angle around a centre, as high as their value and, by default, as wide too. */
export interface Polar3DSpec extends Base3D {
  type: 'polar3d';
  data: Item[];
  /** `value`: the area of a wedge follows its value (default). `equal`: all wedges reach the rim. */
  radius?: 'value' | 'equal';
  /** Height of the highest wedge, as a share of the radius: 0.35 by default. */
  height?: number;
  labels?: boolean;
  legend?: boolean | LegendOptions;
  onItemClick?: (id: string) => void;
}
/** A heatmap of raised tiles: each one as high and as dark as its value. */
export interface Heatmap3DSpec extends Base3D {
  type: 'heatmap3d';
  columns: string[];
  rows: string[];
  values: (number | null)[][];
  /** Colours from the lowest to the highest value. */
  colors?: string[];
  /** Height of the highest tile, as a share of the side of a cell: 0.6 by default. */
  height?: number;
}
/** Bars or spikes standing on a globe, at a longitude and a latitude, as high as their value. */
export interface Globe3DSpec extends Base3D {
  type: 'globe3d';
  data: { name: string; lon: number; lat: number; value: number; color?: string; label?: string; id?: string }[];
  /** Land drawn on the globe (GeoJSON or TopoJSON): a grid of meridians and parallels only without it. */
  geo?: FeatureCollection | Topology;
  object?: string;
  /** `bar` (default): square columns; `spike`: thin pointed ones. */
  shape?: 'bar' | 'spike';
  /** Height of the highest one, as a share of the radius: 0.5 by default. */
  height?: number;
  /** Colour of the highest value, or a list from the lowest to the highest. */
  color?: string | string[];
  onItemClick?: (id: string) => void;
}
/** A building whose floors are coloured by their value (occupancy, energy…); the first item is the ground floor. */
export interface Building3DSpec extends Base3D {
  type: 'building3d';
  data: { name: string; value: number | null; color?: string; label?: string; id?: string }[];
  /** Colours from the lowest to the highest value. */
  colors?: string[];
  /** Lowest and highest value of the colour scale. */
  min?: number;
  max?: number;
  /** Width and depth of the building, in floor heights: [4, 2.6] by default. */
  footprint?: [number, number];
  /** Windows along the width of a floor: 6 by default, 0 for none. */
  windows?: number;
  onItemClick?: (id: string) => void;
}
/** Treemap tiles raised as high as their value, or as a second value, `height`. */
export interface Treemap3DSpec extends Base3D {
  type: 'treemap3d';
  data: (Item & { height?: number })[];
  /** Height of the highest tile, as a share of the longer side: 0.2 by default. */
  height?: number;
  legend?: boolean | LegendOptions;
  onItemClick?: (id: string) => void;
}
/** A Sankey diagram lying on a floor: blocks for the stages, thick ribbons as wide as the flows between them. */
export interface Flow3DSpec extends Base3D {
  type: 'flow3d';
  links: { source: string; target: string; value: number }[];
  colors?: Record<string, string>;
}
/** Radar polygons of several series, raised as plates stacked one above the other. */
export interface Radar3DSpec extends Base3D {
  type: 'radar3d';
  axes: string[];
  series: Series3D[];
  /** Value at the rim: the highest value rounded up by default. */
  max?: number;
  legend?: boolean | LegendOptions;
}
/** Glass tubes filled up to their value, with a ring at their target. */
export interface Progress3DSpec extends Base3D {
  type: 'progress3d';
  data: { name: string; value: number; target?: number; max?: number; color?: string; label?: string }[];
  /** Value of a full tube, for the items without their own `max`: the highest value or target by default. */
  max?: number;
}
/** Units counted with 3D icons in an isometric grid: one lane for each item. */
export interface Pictorial3DSpec extends Base3D {
  type: 'pictorial3d';
  data: Item[];
  /** Value of one icon: chosen so that the longest lane has at most 40 icons by default. */
  unit?: number;
  /** `cube` (default), `house`, `car`, `tree` or `cylinder`. */
  icon?: 'cube' | 'house' | 'car' | 'tree' | 'cylinder';
  /** Icons in a row before the lane goes on in a second row: 10 by default. */
  perRow?: number;
  legend?: boolean | LegendOptions;
}
/** Candlesticks as boxes, as deep as their volume. */
export interface Candles3DSpec extends Base3D {
  type: 'candles3d';
  data: { label: string; open: number; high: number; low: number; close: number; volume?: number }[];
  up?: string;
  down?: string;
}
/** Events along a road that goes away from the eye, the first one in front. */
export interface Timeline3DSpec extends Base3D {
  type: 'timeline3d';
  /** A `date` (a Date, a time in ms, a year or an ISO text) places an event; without one, they are evenly spaced. */
  events: { label: string; date?: string | number | Date; text?: string; color?: string }[];
  /** Colour of the road. */
  color?: string;
}
/** A calendar heatmap as an isometric wall: one block for each day, as high as its value. */
export interface Wall3DSpec extends Base3D {
  type: 'wall3d';
  /** One value for each day (`YYYY-MM-DD`). */
  data: { date: string; value: number | null }[];
  /** Colours from the lowest to the highest value. */
  colors?: string[];
  /** First day of the week: 1 (Monday, default) or 0 (Sunday). */
  weekStart?: 0 | 1;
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
  | Map3DSpec
  | Bubbles3DSpec
  | Area3DSpec
  | Line3DSpec
  | Histogram3DSpec
  | Waterfall3DSpec
  | Gauge3DSpec
  | Cylinder3DSpec
  | Cone3DSpec
  | Polar3DSpec
  | Heatmap3DSpec
  | Globe3DSpec
  | Building3DSpec
  | Treemap3DSpec
  | Flow3DSpec
  | Radar3DSpec
  | Progress3DSpec
  | Pictorial3DSpec
  | Candles3DSpec
  | Timeline3DSpec
  | Wall3DSpec;
