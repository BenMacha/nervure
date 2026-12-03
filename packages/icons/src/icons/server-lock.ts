import type { IconDef } from '../types.ts';

export const serverLock: IconDef = {
  name: 'server-lock',
  category: 'infra',
  tags: ['secure server', 'locked', 'private hosting'],
  motion: 'blink',
  shapes: [
    '*r3 4 12 7 1.5',
    '*r3 13 12 7 1.5',
    '#o6.5 7.5 .9',
    '#o6.5 16.5 .9',
    'M9.5 7.5h3',
    '*!~r15.5 15.5 6 5.5 1',
    '!~M17 15.5V14a1.5 1.5 0 0 1 3 0v1.5',
  ],
};
