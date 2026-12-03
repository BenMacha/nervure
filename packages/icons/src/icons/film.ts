import type { IconDef } from '../types.ts';

export const film: IconDef = {
  name: 'film',
  category: 'media',
  tags: ['movie', 'cinema', 'video', 'reel'],
  motion: 'draw',
  shapes: [
    '*r3.5 3.5 17 17 2',
    'M7.5 3.5v17',
    'M16.5 3.5v17',
    '%M3.5 8h4',
    '%M3.5 12h4',
    '%M3.5 16h4',
    '%M16.5 8h4',
    '%M16.5 12h4',
    '%M16.5 16h4',
  ],
};
