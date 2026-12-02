import { createChart } from './index.ts';
import type { ChartHandle, ChartSpec, RenderOptions } from './types.ts';

// Importing this file on a server must not fail: there is no HTMLElement there.
const Base = (typeof HTMLElement === 'undefined' ? Object : HTMLElement) as typeof HTMLElement;

function fromAttribute(name: string, value: string | null): RenderOptions {
  if (name === 'locale') return { locale: value ?? undefined };
  if (name === 'theme') return { theme: value === 'dark' || value === 'auto' ? value : 'light' };
  if (name === 'zoom') return { zoom: value !== null && value !== 'false' };
  if (name === 'toolbar') return { toolbar: value !== null && value !== 'false' };
  return {
    animation:
      value === 'false' || value === 'none'
        ? false
        : value === 'visible' || value === 'manual'
          ? { start: value }
          : true,
  };
}

/**
 * `<nervure-chart spec='{"type":"gauge","value":60}'>`, or `element.spec = {…}` from code.
 * Works in any framework and in plain HTML. Fires `ready` with the chart in `event.detail`,
 * and `point-click` and `point-hover` with the point (null when the pointer leaves the marks).
 */
export class NervureElement extends Base {
  static observedAttributes = ['spec', 'locale', 'theme', 'animation', 'toolbar', 'zoom'];
  chart: ChartHandle | null = null;
  #spec: ChartSpec | null = null;
  #options: RenderOptions = {};

  get spec(): ChartSpec | null {
    return this.#spec;
  }
  set spec(value: ChartSpec | null) {
    this.#spec = value;
    this.#draw();
  }
  get options(): RenderOptions {
    return this.#options;
  }
  set options(value: RenderOptions) {
    this.#options = value;
    this.#draw();
  }

  connectedCallback(): void {
    if (!this.style.display) this.style.display = 'block';
    if (!this.style.height && !this.clientHeight) this.style.height = '300px';
    this.#draw();
  }
  disconnectedCallback(): void {
    this.chart?.destroy();
    this.chart = null;
  }
  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name !== 'spec') {
      this.#options = { ...this.#options, ...fromAttribute(name, value) };
      this.#draw();
      return;
    }
    try {
      this.spec = value ? (JSON.parse(value) as ChartSpec) : null;
    } catch {
      console.error('nervure: the spec attribute is not valid JSON');
    }
  }
  #draw(): void {
    if (!this.isConnected || !this.#spec) return;
    const o = this.#options;
    const tell = (name: string, detail: unknown) => this.dispatchEvent(new CustomEvent(name, { detail }));
    const options: RenderOptions = {
      ...o,
      onClick: (p) => {
        o.onClick?.(p);
        tell('point-click', p);
      },
      onHover: (p) => {
        o.onHover?.(p);
        tell('point-hover', p);
      },
    };
    if (this.chart) {
      this.chart.update(this.#spec, options);
      return;
    }
    this.chart = createChart(this, this.#spec, options);
    this.dispatchEvent(new CustomEvent('ready', { detail: this.chart }));
  }
}

/** Registers the element; safe to call twice and on a server. */
export function defineElement(name = 'nervure-chart'): void {
  if (typeof customElements !== 'undefined' && !customElements.get(name))
    customElements.define(name, name === 'nervure-chart' ? NervureElement : class extends NervureElement {});
}
defineElement();
