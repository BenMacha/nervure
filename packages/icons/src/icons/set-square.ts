import type { IconDef } from '../types.ts';

export const setSquare: IconDef = {
  name: 'set-square',
  category: 'realestate',
  tags: ['ruler', 'architect', 'measure', 'drawing'],
  motion: 'pop',
  shapes: [
    '*M4 20.5V4l16.5 16.5z',
    'M8 16.5v-5l5 5z',
    '!^M4 8h2',
    '!^M4 12h2',
  ],
};
