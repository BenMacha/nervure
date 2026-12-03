import type { IconDef } from '../types.ts';

export const mountainFlag: IconDef = {
  name: 'mountain-flag',
  category: 'places',
  tags: ['summit', 'goal', 'achievement', 'climb'],
  motion: 'swing',
  origin: '9.5 9',
  shapes: [
    '*M3 20l6.5-11 3.5 5.5 2-3 6 8.5z',
    '~M9.5 9V3.5',
    '!*~M9.5 3.5h4l-1 1.5 1 1.5h-4z',
  ],
};
