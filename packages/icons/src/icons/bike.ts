import type { IconDef } from '../types.ts';

export const bike: IconDef = {
  name: 'bike',
  category: 'transport',
  tags: ['bicycle', 'cycle', 'ride'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    'o6 16 3.5',
    'o18 16 3.5',
    '!~M6 16l3.8-6.5h6.4L18 16',
    '!~M6 16h5.5l4.7-6.5',
    '~M9.8 9.5L8.8 7.5H7',
    '~M16.2 9.5L15.4 6.5h2',
  ],
};
