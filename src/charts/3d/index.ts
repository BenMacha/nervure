import type { ChartDefinition } from '../../core/registry.ts';
import { columns3d, stacked3d } from './columns3d.ts';
import { donut3d, pie3d } from './pie3d.ts';
import { map3d } from './map3d.ts';
import { funnel3d, pyramid3d } from './pyramid3d.ts';
import { ribbon3d } from './ribbon3d.ts';
import { scatter3d } from './scatter3d.ts';
import { surface3d } from './surface3d.ts';

/** The chart types of the 3D family, by name. */
export const charts3d: Record<string, ChartDefinition<never>> = {
  pie3d,
  donut3d,
  columns3d,
  stacked3d,
  ribbon3d,
  surface3d,
  scatter3d,
  pyramid3d,
  funnel3d,
  map3d,
};
