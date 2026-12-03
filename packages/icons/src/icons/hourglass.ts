import type { IconDef } from '../types.ts';

export const hourglass: IconDef = {
  name: 'hourglass',
  category: 'ui',
  tags: ['wait', 'time', 'loading', 'sand'],
  motion: 'flip',
  shapes: [
    '~M7 3.5h10',
    '~M7 20.5h10',
    '*~M8 3.5c0 4 8 4.5 8 8.5s-8 4.5-8 8.5',
    '*~M16 3.5c0 4-8 4.5-8 8.5s8 4.5 8 8.5',
  ],
};
