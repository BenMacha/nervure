import type { IconDef } from '../types.ts';

export const sendMoney: IconDef = {
  name: 'send-money',
  category: 'finance',
  tags: ['transfer', 'payment', 'pay', 'wire'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '*r2.5 7 13 9 1.5',
    'o9 11.5 2',
    '!~M16 13h5.5',
    '!~M19 10.5l2.5 2.5-2.5 2.5',
  ],
};
