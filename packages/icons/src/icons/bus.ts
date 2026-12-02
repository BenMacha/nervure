import type { IconDef } from '../types.ts';

export const bus: IconDef = {
  name: 'bus',
  category: 'transport',
  tags: ['coach', 'public transport'],
  motion: 'bounce',
  shapes: [
    '*~r5 3.5 14 15 2.5',
    '~M5 11h14',
    '~M5 7h14',
    '!#~o8.5 14.5 1.1',
    '!#~o15.5 14.5 1.1',
    'M8 18.5v2',
    'M16 18.5v2',
  ],
};
