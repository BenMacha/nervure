// Theme charts: weather, nature, electricity, nuclear power, oil and gas, and everyday life. Kept out of the main
// entry: `import '@nervure/chart/themes'` registers the types.
import { registerChart } from './core/registry.ts';
import { chartsEnergy } from './charts/themes/energy/index.ts';
import { chartsLiving } from './charts/themes/living/index.ts';

for (const [type, definition] of Object.entries({ ...chartsEnergy, ...chartsLiving })) registerChart(type, definition);

/** The types this entry adds. */
export const typesThemes: string[] = [...Object.keys(chartsEnergy), ...Object.keys(chartsLiving)];
export type * from './specs/themes-energy.ts';
export type * from './specs/themes-living.ts';
