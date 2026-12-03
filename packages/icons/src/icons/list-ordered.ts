import type { IconDef } from '../types.ts';

export const listOrdered: IconDef = {
  name: 'list-ordered',
  category: 'text',
  tags: ['numbered', 'list', 'steps', 'text'],
  motion: 'pop',
  shapes: [
    'M10 6h10',
    'M10 12h10',
    'M10 18h10',
    '!^M4.5 4.5l1-.5v4',
    '!^M4 10.5h1.5a.8.8 0 0 1 .5 1.4L4 14h2.5',
    '!^M4 16.5h2l-1 1.5a1 1 0 1 1-1 1.5',
  ],
};
