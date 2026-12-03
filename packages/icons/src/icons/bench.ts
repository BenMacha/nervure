import type { IconDef } from '../types.ts';

export const bench: IconDef = {
  name: 'bench',
  category: 'places',
  tags: ['bench', 'park', 'rest', 'public space'],
  motion: 'bounce',
  shapes: [
    '*r4 6 16 3 1',
    'M3 11h18',
    'M4 14.5h16',
    'M5 14.5V19',
    'M19 14.5V19',
    'M6 9v2',
    'M18 9v2',
  ],
};
