import type { IconDef } from '../types.ts';

export const attic: IconDef = {
  name: 'attic',
  category: 'facilities',
  tags: ['loft', 'roof window', 'top floor'],
  motion: 'draw',
  shapes: [
    'M2.5 13L12 4.5l9.5 8.5',
    '*M5 11v8.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V11',
    '!r9.5 12.5 5 5 .5',
    '!M12 12.5v5',
  ],
};
