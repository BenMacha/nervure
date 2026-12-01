import { createChart } from './core/create.ts';
import type { ChartHandle, ChartSpec, RenderOptions } from './types.ts';

export interface ChartParams extends RenderOptions {
  spec: ChartSpec;
  onReady?: (chart: ChartHandle) => void;
}

/** Svelte action: `<div use:chart={{ spec }} style="height: 300px"></div>` */
export function chart(node: HTMLElement, { spec, onReady, ...options }: ChartParams) {
  const handle = createChart(node, spec, options);
  onReady?.(handle);
  return {
    update({ spec: next, onReady: _unused, ...rest }: ChartParams) {
      handle.update(next, rest);
    },
    destroy() {
      handle.destroy();
    },
  };
}
