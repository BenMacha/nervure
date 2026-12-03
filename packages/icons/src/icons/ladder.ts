import type { IconDef } from '../types.ts';

export const ladder: IconDef = {
  name: 'ladder',
  category: 'tools',
  tags: ['ladder', 'climb', 'steps', 'height'],
  motion: 'rise',
  shapes: [
    'M7 3v18',
    'M17 3v18',
    '!^M7 7h10',
    '!^M7 11h10',
    '!^M7 15h10',
    '!^M7 19h10',
  ],
};
