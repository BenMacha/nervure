import type { IconDef } from '../types.ts';

export const giftCard: IconDef = {
  name: 'gift-card',
  category: 'events',
  tags: ['gift card', 'voucher', 'present'],
  motion: 'pop',
  shapes: [
    '*r3 6 18 12 2',
    '!M3 10.5h18',
    '!M9 6v12',
    '!*~M9 10.5c-2-3-4-3-4-1.5s2 1.5 4 1.5c2 0 4 0 4-1.5s-2-1.5-4 1.5z',
  ],
};
