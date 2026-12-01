import './charts/index.ts';
import { createChart } from './core/create.ts';
import { exportMarkdown } from './core/export.ts';
import { ShimElement, withDocument } from './render/shim.ts';
import type { ChartSpec, ExportOptions, Format, ThemeInput } from './types.ts';

export interface RenderToSVGOptions extends ExportOptions {
  /** Pixels; 600 × 320 by default. */
  width?: number;
  height?: number;
  /** `light` by default: a server has no colour scheme. */
  theme?: ThemeInput;
  locale?: string;
  /** How figures are written, when the spec says nothing: a function, or options such as { currency: 'EUR' }. */
  format?: Format;
}

/**
 * A chart as a standalone SVG string, without a browser: Node, Deno, Bun, edge workers. Nothing moves and nothing
 * reacts to the pointer; text widths are estimated, so long labels may be cut a little sooner or later than in a page.
 */
export function renderToSVG(spec: ChartSpec, options: RenderToSVGOptions = {}): string {
  const { width = 600, height = 320, theme = 'light', locale, format, ...file } = options;
  return withDocument(() => {
    const host = document.createElement('div');
    if (host instanceof ShimElement) Object.assign(host, { clientWidth: width, clientHeight: height });
    else Object.defineProperties(host, { clientWidth: { value: width }, clientHeight: { value: height } });
    const chart = createChart(host, format && !spec.format ? { ...spec, format } : spec, {
      theme,
      locale,
      animation: false,
    });
    const svg = chart.toSVG(file);
    // In a page, the listeners of the chart are taken away; the shim has none.
    if (typeof cancelAnimationFrame === 'function') chart.destroy();
    return svg;
  });
}

/** The data of a chart as a Markdown table, under its title; no document needed. */
export const toMarkdown = (spec: ChartSpec, options: { locale?: string } = {}): string =>
  exportMarkdown(spec, options.locale);

export type { ChartSpec, ExportOptions, Format, ThemeInput } from './types.ts';
