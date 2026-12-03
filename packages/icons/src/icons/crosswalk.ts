import type { IconDef } from '../types.ts';

export const crosswalk: IconDef = {
  name: 'crosswalk',
  category: 'traffic',
  tags: ['pedestrian', 'zebra', 'crossing', 'street'],
  motion: 'pop',
  shapes: [
    'M3.5 4h17',
    'M3.5 20h17',
    '#^r5 7 2 10 .5',
    '#^r9 7 2 10 .5',
    '#^r13 7 2 10 .5',
    '#^r17 7 2 10 .5',
  ],
};
