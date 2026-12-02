// The theme charts as a separate browser file (cdn/nervure.themes.min.js): load it after cdn/nervure.min.js and
// the types `meteogram`, `genmix`, `tankfarm`… draw like the others.
import { chartsEnergy } from './charts/themes/energy/index.ts';
import { chartsLiving } from './charts/themes/living/index.ts';
import type { ChartDefinition } from './core/registry.ts';

const scope = globalThis as { nervure?: { registerChart?: (type: string, d: ChartDefinition<never>) => void } };
const register = scope.nervure?.registerChart;
if (!register) throw new Error('nervure themes: load nervure.min.js first');
for (const [type, definition] of Object.entries({ ...chartsEnergy, ...chartsLiving })) register(type, definition);
