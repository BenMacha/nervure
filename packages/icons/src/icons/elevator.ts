import type { IconDef } from '../types.ts';

export const elevator: IconDef = {
  name: 'elevator',
  category: 'realestate',
  tags: ['lift', 'floors', 'up', 'down'],
  motion: 'float',
  shapes: [
    'r5 3 14 18 1.5',
    'M12 3v18',
    '!~M7.5 10.5L9 8.5l1.5 2',
    '!~M13.5 13.5l1.5 2 1.5-2',
  ],
};
