import type { Ctx } from './context.ts';
import type { ChartSpec } from '../types.ts';

export type Cell = string | number | null;
/** One chart type. `table` gives the rows of the CSV export, its heading first. */
export interface ChartDefinition<S = ChartSpec> {
  draw: (context: Ctx, spec: S) => void;
  describe: (spec: S) => string;
  table: (spec: S) => Cell[][];
}

const types = new Map<string, ChartDefinition<never>>();

/** Adds a chart type, or replaces one. */
export function registerChart<S>(type: string, definition: ChartDefinition<S>): void {
  types.set(type, definition);
}

export function definitionOf(spec: ChartSpec): ChartDefinition {
  const found = types.get(spec.type);
  if (!found) throw new Error(`nervure: unknown chart type "${spec.type}"`);
  return found as ChartDefinition;
}
