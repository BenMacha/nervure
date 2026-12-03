import type { IconDef } from '../types.ts';

export const paintRoller: IconDef = {
  name: 'paint-roller',
  category: 'realestate',
  tags: ['renovation', 'paint', 'decorate', 'wall'],
  motion: 'float',
  shapes: [
    '*~r4 3.5 13 5 1.5',
    '~M17 6h2.5v4.5H11.5V14',
    '!~r10 14 3 7 1',
  ],
};
