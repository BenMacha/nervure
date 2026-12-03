import type { IconDef } from '../types.ts';

export const sandwich: IconDef = {
  name: 'sandwich',
  category: 'food',
  tags: ['sandwich', 'lunch', 'snack', 'bread'],
  motion: 'bounce',
  shapes: [
    '*~M3.5 9.5L12 5l8.5 4.5z',
    '!~M3.5 12.5h17',
    '*~M3.5 15.5h17v2A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z',
  ],
};
