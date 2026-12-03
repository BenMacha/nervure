import { createChart } from './index.ts';
import type { ChartHandle, ChartSpec, RenderOptions } from './types.ts';

/** What this file needs of a Stimulus controller; `@hotwired/stimulus` itself is yours. */
interface Controller {
  element: Element;
  specValue: ChartSpec;
  optionsValue: RenderOptions;
  chart?: ChartHandle;
}
type Base = abstract new (...args: never[]) => object;

/**
 * Stimulus controller, for Symfony UX, Rails and Laravel:
 *
 *     import { Controller } from '@hotwired/stimulus';
 *     import { chartController } from '@nervure/chart/stimulus';
 *     export default chartController(Controller);
 *
 *     <div data-controller="chart" data-chart-spec-value="{…}" style="height: 300px"></div>
 *
 * It follows Turbo: the chart is removed with its element, and a new value draws it again.
 */
export function chartController<T extends Base>(StimulusController: T): T {
  // The methods are called by Stimulus with the controller as `this`.
  const methods = {
    connect(this: Controller): void {
      this.element.replaceChildren();
      this.chart = createChart(this.element as HTMLElement, this.specValue, this.optionsValue);
      this.element.dispatchEvent(new CustomEvent('chart:ready', { detail: this.chart, bubbles: true }));
    },
    disconnect(this: Controller): void {
      this.chart?.destroy();
      this.chart = undefined;
    },
    specValueChanged(this: Controller): void {
      this.chart?.update(this.specValue, this.optionsValue);
    },
  };
  abstract class Chart extends (StimulusController as Base) {
    static values = { spec: Object, options: Object };
  }
  Object.assign(Chart.prototype, methods);
  return Chart as unknown as T;
}
