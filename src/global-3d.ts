// The 3D family as a separate browser file (cdn/nervure.3d.min.js): load it after cdn/nervure.min.js and the
// types `pie3d`, `columns3d`, `surface3d`… draw like the others.
import { charts3d } from './charts/3d/index.ts';
import type { ChartDefinition } from './core/registry.ts';

const scope = globalThis as { nervure?: { registerChart?: (type: string, d: ChartDefinition<never>) => void } };
const register = scope.nervure?.registerChart;
if (!register) throw new Error('nervure 3d: load nervure.min.js first');
for (const [type, definition] of Object.entries(charts3d)) register(type, definition);
