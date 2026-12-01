import type { ChartDefinition } from '../../core/registry.ts';
import type { CandlestickSpec } from '../../specs/finance.ts';
import { body, describePrices, drawPrices, priceTable } from './prices.ts';

export const candlestick: ChartDefinition<CandlestickSpec> = {
  draw: (c, s) => {
    drawPrices(c, s, body);
  },
  describe: describePrices,
  table: priceTable,
};
