import type { IconDef } from '../types.ts';

export const level: IconDef = {
  name: 'level',
  category: 'tools',
  tags: ['spirit level', 'level', 'align', 'flat'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '*r2.5 9 19 6 1.5',
    '!r9.5 10.5 5 3 1.5',
    '!#~o12 12 .8',
    'M6 9v2',
    'M18 9v2',
  ],
};
