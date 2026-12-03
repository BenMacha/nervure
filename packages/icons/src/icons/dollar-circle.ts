import type { IconDef } from '../types.ts';

export const dollarCircle: IconDef = {
  name: 'dollar-circle',
  category: 'finance',
  tags: ['usd', 'currency', 'money', 'price'],
  motion: 'flip',
  shapes: [
    '*~o12 12 8.5',
    '!~M14.5 9.2a2.5 2 0 0 0-2.5-1.5c-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2a2.5 2 0 0 1-2.5-1.5',
    '!~M12 6v1.5',
    '!~M12 16.5V18',
  ],
};
