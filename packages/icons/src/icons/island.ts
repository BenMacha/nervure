import type { IconDef } from '../types.ts';

export const island: IconDef = {
  name: 'island',
  category: 'places',
  tags: ['island', 'holiday', 'tropical', 'beach'],
  motion: 'swing',
  origin: '12 16',
  shapes: [
    '*M3 19c2-2 5-3 9-3s7 1 9 3z',
    '~M12 16c0-3 .5-5.5 1.5-7.5',
    '!*~M13.5 8.5C11.5 6 8 6 6 7.5c2.5 0 5 .3 7.5 1z',
    '!*~M13.5 8.5c1-2.5 3.5-3.5 6-3-1.5 1.5-3.5 2.5-6 3z',
  ],
};
