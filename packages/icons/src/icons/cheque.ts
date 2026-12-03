import type { IconDef } from '../types.ts';

export const cheque: IconDef = {
  name: 'cheque',
  category: 'finance',
  tags: ['check', 'payment', 'bank', 'signature'],
  motion: 'write',
  shapes: [
    '*r2.5 6 19 12 1.5',
    'M6 10.5h6',
    'M6 14h4',
    '!~M13 15l2-3 2 2 2.5-3.5',
  ],
};
