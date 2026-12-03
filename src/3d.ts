// The 3D family: pies, donuts, columns, ribbons, areas, surfaces, points, bubbles, paths, grids, waterfalls, gauges,
// tanks, pyramids, funnels, cones, polar areas and maps with a thickness,
// drawn in SVG. Kept out of the main entry: `import '@nervure/chart/3d'` registers the types.
import { registerChart } from './core/registry.ts';
import { charts3d } from './charts/3d/index.ts';

for (const [type, definition] of Object.entries(charts3d)) registerChart(type, definition);

/** The types this entry adds. */
export const types3d: string[] = Object.keys(charts3d);
export type * from './specs/3d.ts';
