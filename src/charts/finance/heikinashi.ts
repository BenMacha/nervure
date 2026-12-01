import type { ChartDefinition } from '../../core/registry.ts';
import type { Candle, HeikinAshiSpec } from '../../specs/finance.ts';
import { body, describePrices, drawPrices, priceTable } from './prices.ts';

export function smooth(data: Candle[]): Candle[] {
  const out: Candle[] = [];
  for (const d of data) {
    const close = (d.open + d.high + d.low + d.close) / 4;
    const before = out.at(-1);
    const open = before ? (before.open + before.close) / 2 : (d.open + d.close) / 2;
    out.push({ ...d, open, close, high: Math.max(d.high, open, close), low: Math.min(d.low, open, close) });
  }
  return out;
}

export const heikinashi: ChartDefinition<HeikinAshiSpec> = {
  draw: (c, s) => {
    drawPrices(c, { ...s, data: smooth(s.data) }, body);
  },
  describe: describePrices,
  table: priceTable,
};
