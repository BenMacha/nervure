import type { IconDef } from '../types.ts';

export const tram: IconDef = {
  name: 'tram',
  category: 'transport',
  tags: ['streetcar', 'light rail', 'city', 'public transport'],
  motion: 'bounce',
  shapes: [
    '*~r6 3.5 12 14 2.5',
    '~M6 11h12',
    'M9 21l1.5-3.5',
    'M15 21l-1.5-3.5',
    '!#~o9 14 1',
    '!#~o15 14 1',
  ],
};
