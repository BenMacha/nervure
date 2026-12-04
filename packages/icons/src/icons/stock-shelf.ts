import type { IconDef } from '../types.ts';

export const stockShelf: IconDef = {
  name: 'stock-shelf',
  category: 'commerce',
  tags: ['shelving', 'inventory', 'storage'],
  motion: 'drop',
  shapes: [
    'M4 3.5v17',
    'M20 3.5v17',
    'M4 11h16',
    'M4 19h16',
    '*~r6.5 5.5 4.5 5.5 .5',
    '*~r13 7 4.5 4 .5',
    '*r7.5 14 9 5 .5',
  ],
};
