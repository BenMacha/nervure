import type { IconDef } from '../types.ts';

export const candlestick: IconDef = {
  name: 'candlestick',
  category: 'finance',
  tags: ['trading', 'stock', 'chart', 'market'],
  motion: 'grow',
  shapes: [
    'M6 3.5v17',
    '*^r4.5 7 3 7 .5',
    'M12 5v14',
    '*^r10.5 9 3 5 .5',
    'M18 4v15',
    '*^r16.5 6 3 9 .5',
  ],
};
