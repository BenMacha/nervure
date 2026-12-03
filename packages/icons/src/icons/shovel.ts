import type { IconDef } from '../types.ts';

export const shovel: IconDef = {
  name: 'shovel',
  category: 'tools',
  tags: ['shovel', 'dig', 'garden', 'build'],
  motion: 'tilt',
  origin: '19.5 4.5',
  shapes: [
    '~M18.5 3.5l2 2',
    '~M19.5 4.5L10 14',
    '*!~M10.5 10.5l3 3-3.5 3.5c-1.5 1.5-4 1.5-5.5 0-1.5-1.5-1.5-4 0-5.5z',
  ],
};
