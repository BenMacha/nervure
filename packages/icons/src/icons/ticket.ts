import type { IconDef } from '../types.ts';

export const ticket: IconDef = {
  name: 'ticket',
  category: 'commerce',
  tags: ['event', 'coupon', 'pass', 'admission'],
  motion: 'write',
  shapes: [
    '*M3.5 6.5A1.5 1.5 0 0 1 5 5h14a1.5 1.5 0 0 1 1.5 1.5v3a2.5 2.5 0 0 0 0 5v3A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5v-3a2.5 2.5 0 0 0 0-5z',
    '!~M14 5v2.5',
    '!~M14 10.5v3',
    '!~M14 16.5V19',
  ],
};
