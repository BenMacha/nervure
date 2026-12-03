import type { IconDef } from '../types.ts';

export const exchange: IconDef = {
  name: 'exchange',
  category: 'finance',
  tags: ['swap', 'convert', 'currency', 'trade'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '~M4 8.5h14.5',
    '~M15 5l3.5 3.5L15 12',
    '!M20 15.5H5.5',
    '!M9 12l-3.5 3.5L9 19',
  ],
};
