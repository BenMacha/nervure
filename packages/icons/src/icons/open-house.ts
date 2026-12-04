import type { IconDef } from '../types.ts';

export const openHouse: IconDef = {
  name: 'open-house',
  category: 'realestate',
  tags: ['open day', 'viewing', 'welcome'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '*M5 10.5v8A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-8',
    'M2.5 11.5L12 4l9.5 7.5',
    '!~M10 20v-6l4-1.2V20',
  ],
};
