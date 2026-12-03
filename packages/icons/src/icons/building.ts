import type { IconDef } from '../types.ts';

export const building: IconDef = {
  name: 'building',
  category: 'realestate',
  tags: ['office', 'apartment', 'company', 'real estate'],
  motion: 'pop',
  shapes: [
    '*M5 20.5V5A1.5 1.5 0 0 1 6.5 3.5h7A1.5 1.5 0 0 1 15 5v15.5',
    'M15 9.5h3.5A1.5 1.5 0 0 1 20 11v9.5',
    'M3 20.5h18',
    '!^M8.5 7.5h3',
    '!^M8.5 11h3',
    '!^M8.5 14.5h3',
  ],
};
