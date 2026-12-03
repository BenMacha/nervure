import type { IconDef } from '../types.ts';

export const hotel: IconDef = {
  name: 'hotel',
  category: 'places',
  tags: ['hotel', 'stay', 'accommodation', 'travel'],
  motion: 'flash',
  shapes: [
    '*r4 3.5 16 17 1',
    '!^r7 7 4 3 .5',
    '!^r13 7 4 3 .5',
    '!^r7 12 4 3 .5',
    '!^r13 12 4 3 .5',
    'M10 20.5v-3h4v3',
  ],
};
