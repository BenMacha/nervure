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
export type MapCharts = MapSpec;
