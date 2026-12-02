import type { ChartDefinition } from '../../core/registry.ts';
import { bubbles3d } from './bubbles3d.ts';
import { area3d } from './area3d.ts';
import { line3d } from './line3d.ts';
import { histogram3d } from './histogram3d.ts';
import { waterfall3d } from './waterfall3d.ts';
import { gauge3d } from './gauge3d.ts';
import { cylinder3d } from './cylinder3d.ts';
import { cone3d } from './cone3d.ts';
import { polar3d } from './polar3d.ts';
import { heatmap3d } from './heatmap3d.ts';
import { columns3d, stacked3d } from './columns3d.ts';
import { donut3d, pie3d } from './pie3d.ts';
import { map3d } from './map3d.ts';
import { funnel3d, pyramid3d } from './pyramid3d.ts';
import { ribbon3d } from './ribbon3d.ts';
import { scatter3d } from './scatter3d.ts';
import { surface3d } from './surface3d.ts';
import { globe3d } from './globe3d.ts';
import { wall3d } from './wall3d.ts';
import { timeline3d } from './timeline3d.ts';
import { candles3d } from './candles3d.ts';
import { pictorial3d } from './pictorial3d.ts';
import { progress3d } from './progress3d.ts';
import { radar3d } from './radar3d.ts';
import { flow3d } from './flow3d.ts';
import { treemap3d } from './treemap3d.ts';
import { building3d } from './building3d.ts';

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
  bubbles3d,
  area3d,
  line3d,
  histogram3d,
  waterfall3d,
  gauge3d,
  cylinder3d,
  cone3d,
  polar3d,
  heatmap3d,
  globe3d,
  building3d,
  treemap3d,
  flow3d,
  radar3d,
  progress3d,
  pictorial3d,
  candles3d,
  timeline3d,
  wall3d,
};
