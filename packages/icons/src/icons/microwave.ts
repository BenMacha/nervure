import type { IconDef } from '../types.ts';

export const microwave: IconDef = {
  name: 'microwave',
  category: 'workplace',
  tags: ['kitchen', 'heat', 'lunch', 'appliance'],
  motion: 'flash',
  shapes: [
    '*r2.5 5 19 14 2',
    'r5 7.5 10 9 1',
    'M18 8.5v.5',
    'M18 11.5v.5',
    '!~M7.5 12h5',
  ],
};
