import type { IconDef } from '../types.ts';

export const inventory: IconDef = {
  name: 'inventory',
  category: 'business',
  tags: ['inventory', 'stock', 'shelves', 'storage'],
  motion: 'bounce',
  shapes: [
    'M4 3v18',
    'M20 3v18',
    'M4 10h16',
    'M4 17h16',
    '*^r6.5 6 4 4 .5',
    '*!^r12 5 5 5 .5',
    '*^r7 13 6 4 .5',
    '*^r14.5 13.5 3.5 3.5 .5',
  ],
};
