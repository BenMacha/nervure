import type { IconDef } from '../types.ts';

export const piano: IconDef = {
  name: 'piano',
  category: 'events',
  tags: ['keyboard', 'music', 'keys'],
  motion: 'flash',
  shapes: [
    '*r3 5 18 14 1.5',
    'M3 11h18',
    'M7.5 11v8',
    'M12 11v8',
    'M16.5 11v8',
    '!#^r6.6 11 1.8 4.5 .3',
    '!#^r11.1 11 1.8 4.5 .3',
    '!#^r15.6 11 1.8 4.5 .3',
  ],
};
