import type { IconDef } from '../types.ts';

export const requestMoney: IconDef = {
  name: 'request-money',
  category: 'finance',
  tags: ['receive', 'invoice', 'get paid', 'transfer'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    '*r8.5 7 13 9 1.5',
    'o15 11.5 2',
    '!~M8 13H2.5',
    '!~M5 10.5L2.5 13 5 15.5',
  ],
};
