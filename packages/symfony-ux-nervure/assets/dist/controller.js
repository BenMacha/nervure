import { Controller } from '@hotwired/stimulus';
import { createChart } from '@nervure/chart';

/**
 * Draws a nervure chart with the `spec` and `options` values, and draws it again when they change:
 * a Turbo Stream or a Live Component re-render that updates the values updates the chart.
 * The chart is removed with its element (Turbo Drive, Turbo Frames).
 *
 * Events: `nervure--symfony--chart:connect` and `:update`, with the chart in `event.detail.chart`.
 */
export default class extends Controller {
  static values = { spec: Object, options: Object };
  static targets = ['canvas'];

  connect() {
    this.connected = true;
    this.draw();
  }

  disconnect() {
    this.connected = false;
    this.chart?.destroy();
    this.chart = undefined;
  }

  specValueChanged() {
    this.redraw();
  }

  optionsValueChanged() {
    this.redraw();
  }

  /** The element the chart is drawn in: the `canvas` target, or the controller element itself. */
  get host() {
    return this.hasCanvasTarget ? this.canvasTarget : this.element;
  }

  draw() {
    if (!this.hasSpecValue || !this.specValue.type) return;
    this.chart?.destroy();
    this.host.replaceChildren();
    this.chart = createChart(this.host, this.specValue, this.optionsValue);
    this.dispatch('connect', { detail: { chart: this.chart } });
  }

  redraw() {
    // Stimulus calls the value callbacks once before `connect`, which draws the chart.
    if (!this.connected) return;
    // No chart yet (a spec given later), or a morph (Turbo 8 page refresh) took the drawing away.
    if (!this.chart || !this.host.contains(this.chart.svg)) {
      this.draw();
      return;
    }
    this.chart.update(this.specValue, this.optionsValue);
    this.dispatch('update', { detail: { chart: this.chart } });
  }
}
