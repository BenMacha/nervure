import { createChart } from './render.ts';
import type { ChartHandle, ChartSpec, RenderOptions } from './types.ts';

// Importing this file on a server must not fail: there is no HTMLElement there.
const Base = (typeof HTMLElement === 'undefined' ? class {} : HTMLElement) as typeof HTMLElement;

/**
 * `<nervure-chart spec='{"type":"gauge","value":60}'>`, or `element.spec = {…}` from code.
 * Works in any framework and in plain HTML. Fires `ready` with the chart in `event.detail`.
 */
export class NervureElement extends Base {
  static observedAttributes = ['spec', 'locale'];
  chart: ChartHandle | null = null;
  #spec: ChartSpec | null = null;
  #options: RenderOptions = {};

  get spec(): ChartSpec | null { return this.#spec; }
  set spec(value: ChartSpec | null) { this.#spec = value; this.#draw(); }
  get options(): RenderOptions { return this.#options; }
  set options(value: RenderOptions) { this.#options = value; this.#draw(); }

  connectedCallback(): void {
    if (!this.style.display) this.style.display = 'block';
    if (!this.style.height && !this.clientHeight) this.style.height = '300px';
    this.#draw();
  }
  disconnectedCallback(): void { this.chart?.destroy(); this.chart = null; }
  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === 'locale') { this.#options = { ...this.#options, locale: value ?? undefined }; this.#draw(); return; }
    try { this.spec = value ? (JSON.parse(value) as ChartSpec) : null; } catch { console.error('nervure: the spec attribute is not valid JSON'); }
  }
  #draw(): void {
    if (!this.isConnected || !this.#spec) return;
    if (this.chart) { this.chart.update(this.#spec, this.#options); return; }
    this.chart = createChart(this, this.#spec, this.#options);
    this.dispatchEvent(new CustomEvent('ready', { detail: this.chart }));
  }
}

/** Registers the element; safe to call twice and on a server. */
export function defineElement(name = 'nervure-chart'): void {
  if (typeof customElements !== 'undefined' && !customElements.get(name)) customElements.define(name, name === 'nervure-chart' ? NervureElement : class extends NervureElement {});
}
defineElement();
