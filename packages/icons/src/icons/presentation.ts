import type { IconDef } from '../types.ts';

export const presentation: IconDef = {
  name: 'presentation',
  category: 'business',
  tags: ['presentation', 'slides', 'board', 'meeting'],
  motion: 'grow',
  shapes: [
    '*r3 4 18 11 1',
    'M2 4h20',
    'M12 15v3',
    'M8 21l4-3 4 3',
    '!^M7 12v-2',
    '!^M10 12V8',
    '!^M13 12v-3',
  ],
};
