import type { IconDef } from '../types.ts';

export const bandage: IconDef = {
  name: 'bandage',
  category: 'health',
  tags: ['plaster', 'wound', 'care'],
  motion: 'pop',
  shapes: [
    '*M8.5 20.5l-5-5a2 2 0 0 1 0-2.8l9.2-9.2a2 2 0 0 1 2.8 0l5 5a2 2 0 0 1 0 2.8l-9.2 9.2a2 2 0 0 1-2.8 0z',
    '!M12 8.5l3.5 3.5-3.5 3.5-3.5-3.5z',
    '#^o11 11 .6',
    '#^o13 13 .6',
    '#^o11 13 .6',
    '#^o13 11 .6',
  ],
};
