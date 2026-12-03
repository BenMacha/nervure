import type { IconDef } from '../types.ts';

export const volcano: IconDef = {
  name: 'volcano',
  category: 'nature',
  tags: ['volcano', 'eruption', 'mountain', 'lava'],
  motion: 'rise',
  shapes: [
    '*M3 20.5L9 9h6l6 11.5z',
    '!M9 9c1 1.5 2 2 3 0s2-1.5 3 0',
    '!^M12 6V3',
    '!^M9 5l-1.5-1.5',
    '!^M15 5l1.5-1.5',
  ],
};
