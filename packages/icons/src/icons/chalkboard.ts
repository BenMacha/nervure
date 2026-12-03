import type { IconDef } from '../types.ts';

export const chalkboard: IconDef = {
  name: 'chalkboard',
  category: 'education',
  tags: ['board', 'teaching', 'class', 'lesson'],
  motion: 'write',
  shapes: [
    '*r3 3.5 18 13 1',
    'M7 20.5l2-4',
    'M17 20.5l-2-4',
    '!~M6.5 8l2 1.5 2-1.5 2 1.5',
    '!~M6.5 12h7',
  ],
};
