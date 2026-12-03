import type { IconDef } from '../types.ts';

export const powerSocket: IconDef = {
  name: 'power-socket',
  category: 'facilities',
  tags: ['plug', 'electricity', 'outlet', 'power'],
  motion: 'pop',
  shapes: [
    '*r3.5 3.5 17 17 4',
    'o12 12 5.5',
    '!#^o10 12 1',
    '!#^o14 12 1',
  ],
};
