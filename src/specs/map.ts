import type { Base } from '../types.ts';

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
export type MapCharts = MapSpec | CartogramSpec;
