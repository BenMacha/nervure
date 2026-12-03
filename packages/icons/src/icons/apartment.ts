import type { IconDef } from '../types.ts';

export const apartment: IconDef = {
  name: 'apartment',
  category: 'realestate',
  tags: ['flat', 'block', 'residence', 'housing'],
  motion: 'pop',
  shapes: [
    '*M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21',
    'M3.5 21h17',
    '!^M9 7h1.5',
    '!^M13.5 7H15',
    '!^M9 11h1.5',
    '!^M13.5 11H15',
    'M10.5 21v-4.5h3V21',
  ],
};
