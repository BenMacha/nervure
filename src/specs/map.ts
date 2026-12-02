import type { Base, LegendOptions } from '../types.ts';

export type Position = number[];
export interface GeoFeature {
  type: 'Feature';
  id?: string | number;
  properties?: Record<string, unknown> | null;
  geometry: { type: string; coordinates: unknown } | null;
}
export interface FeatureCollection {
  type: 'FeatureCollection';
  features: GeoFeature[];
}
export interface Topology {
  type: 'Topology';
  arcs: Position[][];
  transform?: { scale: [number, number]; translate: [number, number] };
  objects: Record<string, unknown>;
}
export interface MapPoint {
  lon: number;
  lat: number;
  label: string;
  value?: number;
  color?: string;
  id?: string;
}
export interface MapRoute {
  from: [number, number];
  to: [number, number];
  label?: string;
  color?: string;
}
export interface MapSpec extends Base {
  type: 'map';
  /** GeoJSON or TopoJSON. nervure ships no map data. */
  geo: FeatureCollection | Topology;
  /** Object to read in a TopoJSON file; the first one by default. */
  object?: string;
  /** `equalEarth` and `gallPeters` keep every place at its true size. */
  projection?: 'mercator' | 'equirectangular' | 'naturalEarth' | 'equalEarth' | 'gallPeters' | 'conic' | 'orthographic';
  /** Writes the area of a place in its tooltip. */
  area?: boolean;
  /** Longitude and latitude at the centre (`orthographic`). */
  rotate?: [number, number];
  /** Value of each feature, by `key`. */
  values?: Record<string, number | null>;
  /** Property that identifies a feature; its `id` by default. */
  key?: string;
  /** Property shown as its name. */
  nameKey?: string;
  /** Colour of the highest value, or a list from the lowest to the highest. */
  color?: string | string[];
  legend?: boolean;
  points?: MapPoint[];
  routes?: MapRoute[];
  /** Buttons, drag, and ctrl + wheel. */
  zoom?: boolean;
  onFeatureClick?: (id: string, feature: GeoFeature) => void;
  onPointClick?: (point: MapPoint) => void;
}
/** Each place becomes a circle as large as its value, near its true position, none over another (Dorling). */
export interface CartogramSpec extends Base {
  type: 'cartogram';
  /** GeoJSON or TopoJSON: polygons, or points at the middle of each place. */
  geo: FeatureCollection | Topology;
  object?: string;
  projection?: MapSpec['projection'];
  rotate?: [number, number];
  values: Record<string, number | null>;
  key?: string;
  nameKey?: string;
  /** Group of each place, by `key`: the circles take its colour, with a legend. */
  groups?: Record<string, string>;
  color?: string | string[];
  legend?: boolean;
  /** Draws the places, pale, under the circles: true by default. */
  outline?: boolean;
  onFeatureClick?: (id: string, feature: GeoFeature) => void;
}
export type MapCharts =
  MapSpec | CartogramSpec | FlowMapSpec | SpikeMapSpec | DotDensitySpec | HexbinMapSpec | PinMapSpec | PieMapSpec;

// Maps
/** A pale map under the marks of the next types; without `geo`, the marks alone. */
export interface MapBase extends Base {
  geo?: FeatureCollection | Topology;
  object?: string;
  projection?: MapSpec['projection'];
  rotate?: [number, number];
  key?: string;
  nameKey?: string;
  /** Buttons, drag, and ctrl + wheel, as on `map`. */
  zoom?: boolean;
}
export interface MapFlow {
  /** `id` (else `label`) of a place. */
  from: string;
  to: string;
  value: number;
  color?: string;
}
/** Curved arrows from place to place, as wide as their volume. */
export interface FlowMapSpec extends MapBase {
  type: 'flowmap';
  places: MapPoint[];
  flows: MapFlow[];
  /** Arrow heads: true by default. */
  arrows?: boolean;
  /** The places the flows leave from, which can be switched off. */
  legend?: boolean | LegendOptions;
  onFlowClick?: (flow: MapFlow) => void;
}
/** A spike at each place, as tall as its value. */
export interface SpikeMapSpec extends MapBase {
  type: 'spikemap';
  /** Value of each feature, by `key`: its spike stands at its middle. */
  values?: Record<string, number | null>;
  points?: MapPoint[];
  color?: string;
  /** A spike of the largest value, with its figure. */
  legend?: boolean;
  onPointClick?: (point: MapPoint) => void;
}
export interface DotSeries {
  name: string;
  /** Count of each feature, by `key`. */
  values: Record<string, number | null>;
  color?: string;
}
/** Dots scattered inside each place; one dot stands for `per`. */
export interface DotDensitySpec extends MapBase {
  type: 'dotdensity';
  geo: FeatureCollection | Topology;
  /** One group, or several, each with its colour. */
  series: DotSeries[];
  /** What one dot stands for; about 1,500 dots by default. */
  per?: number;
  /** Groups that can be switched off, and what a dot stands for: true by default. */
  legend?: boolean | LegendOptions;
}
/** Hexagons over the map, as dark as the number of points (or their sum) inside. */
export interface HexbinMapSpec extends MapBase {
  type: 'hexbinmap';
  points: { lon: number; lat: number; value?: number }[];
  /** Radius of a hexagon in pixels: 10 by default. */
  radius?: number;
  color?: string | string[];
  legend?: boolean;
}
/** Pins that gather into numbered circles when they are close; a circle opens on zoom, a pin opens a card. */
export interface PinMapSpec extends MapBase {
  type: 'pinmap';
  points: MapPoint[];
  /** Distance in pixels under which pins gather: 32 by default, 0 never. */
  cluster?: number;
  onPointClick?: (point: MapPoint) => void;
}
export interface PiePlace {
  label: string;
  lon: number;
  lat: number;
  /** One value for each of `names`. */
  values: (number | null)[];
}
/** A small pie at each place, as large as its total. */
export interface PieMapSpec extends MapBase {
  type: 'piemap';
  names: string[];
  places: PiePlace[];
  colors?: string[];
  /** The names, which can be switched off: true by default. */
  legend?: boolean | LegendOptions;
  onPointClick?: (place: PiePlace) => void;
}
