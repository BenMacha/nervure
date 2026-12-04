import type { IconDef } from '../types.ts';

export const shower: IconDef = {
  name: 'shower',
  category: 'facilities',
  tags: ['bathroom', 'water', 'wash'],
  motion: 'fall',
  shapes: [
    'M5 21V7a3.5 3.5 0 0 1 7 0v1',
    '*M8.5 11.5a3.5 3.5 0 0 1 7 0z',
    '!^M9.5 14.5v1.5',
    '!^M12 14.5v2.5',
    '!^M14.5 14.5v1.5',
    '!^M10.5 18.5v1.5',
    '!^M13.5 19v1.5',
  ],
};
