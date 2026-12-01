import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { OhlcSpec } from '../../specs/finance.ts';
import { describePrices, drawPrices, priceTable, type Mark } from './prices.ts';

/** A stem, the opening on its left and the close on its right. */
const bar: Mark = (g, d, x, width, color, y) => {
  svgEl(
    'path',
    {
      d: `M${x} ${y(d.high)}V${y(d.low)}M${x - width / 2} ${y(d.open)}H${x}M${x} ${y(d.close)}H${x + width / 2}`,
      stroke: color,
      'stroke-width': Math.min(2, Math.max(1, width / 5)),
      fill: 'none',
    },
    g,
  );
};

export const ohlc: ChartDefinition<OhlcSpec> = {
  draw: (c, s) => {
    drawPrices(c, s, bar);
  },
  describe: describePrices,
  table: priceTable,
};
