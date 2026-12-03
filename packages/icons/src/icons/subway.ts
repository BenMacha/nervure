import type { IconDef } from '../types.ts';

export const subway: IconDef = {
  name: 'subway',
  category: 'transport',
  tags: ['subway', 'metro', 'underground', 'train'],
  motion: 'bounce',
  shapes: [
    '*~r6 3.5 12 14 3',
    '!~r8 6.5 8 4.5 1',
    '#~o9 14 1',
    '#~o15 14 1',
    'M8 21l2-3.5',
    'M16 21l-2-3.5',
  ],
};
