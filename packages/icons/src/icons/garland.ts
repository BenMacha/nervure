import type { IconDef } from '../types.ts';

export const garland: IconDef = {
  name: 'garland',
  category: 'events',
  tags: ['bunting', 'party flags', 'decoration'],
  motion: 'swing',
  origin: '12 5',
  shapes: [
    'M2.5 5c3 4 6 5 9.5 5s6.5-1 9.5-5',
    '*^M5.5 8.2l-.3 4 3.2-2.2z',
    '*^M10.5 9.9l1.5 3.8 1.5-3.8z',
    '*^M15.6 10l3.2 2.2-.3-4z',
  ],
};
