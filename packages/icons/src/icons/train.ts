import type { IconDef } from '../types.ts';

export const train: IconDef = {
  name: 'train',
  category: 'transport',
  tags: ['rail', 'metro', 'tram', 'subway'],
  motion: 'bounce',
  shapes: [
    '*~r6 3.5 12 14 3',
    '~M6 10h12',
    '!#~o9.5 13.8 1.1',
    '!#~o14.5 13.8 1.1',
    'M8.5 21l2-3.5',
    'M15.5 21l-2-3.5',
  ],
};
