import { registerChart } from '../../core/registry.ts';
import { candlestick } from './candlestick.ts';
import { heikinashi } from './heikinashi.ts';
import { ohlc } from './ohlc.ts';
import { renko } from './renko.ts';

registerChart('candlestick', candlestick);
registerChart('heikinashi', heikinashi);
registerChart('ohlc', ohlc);
registerChart('renko', renko);
