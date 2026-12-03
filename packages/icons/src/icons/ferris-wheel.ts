import type { IconDef } from '../types.ts';

export const ferrisWheel: IconDef = {
  name: 'ferris-wheel',
  category: 'places',
  tags: ['ferris wheel', 'fair', 'fun', 'park'],
  motion: 'spin',
  origin: '12 10',
  shapes: [
    '~o12 10 7',
    '~M12 3v14',
    '~M5 10h14',
    '#^o12 3 1.2',
    '#^o19 10 1.2',
    '#^o12 17 1.2',
    '#^o5 10 1.2',
    'M12 10l-4 11',
    'M12 10l4 11',
    'M7 21h10',
  ],
};
