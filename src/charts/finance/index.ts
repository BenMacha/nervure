import { registerChart } from '../../core/registry.ts';
import { candlestick } from './candlestick.ts';
import { heikinashi } from './heikinashi.ts';
import { kagi } from './kagi.ts';
import { ohlc } from './ohlc.ts';
import { renko } from './renko.ts';

registerChart('candlestick', candlestick);
registerChart('heikinashi', heikinashi);
registerChart('kagi', kagi);
registerChart('ohlc', ohlc);
registerChart('renko', renko);
