import type { ChartDefinition } from '../../core/registry.ts';
import type { Heatmap3DSpec } from '../../specs/3d.ts';
import { grid, gridTable } from './histogram3d.ts';
import { clamp, turnable, viewOf } from './space.ts';

export const heatmap3d: ChartDefinition<Heatmap3DSpec> = {
  draw: (c, s) => {
    grid(c, s, {
      z: s.values ?? [],
      x: s.columns,
      y: s.rows,
      colors: s.colors,
      width: 0.92,
      tiles: true,
      height: clamp(s.height ?? 0.6, 0.05, 3),
      view: [25, 50],
    });
    turnable(c, s, viewOf(c, s, 25, 50, 5, 89), 5, 89);
  },
  describe: (s) => `3D heatmap, ${(s.rows ?? []).length} rows by ${(s.columns ?? []).length} columns`,
  table: (s) => gridTable(Array.isArray(s.values) ? s.values : [], s.columns, s.rows),
};
