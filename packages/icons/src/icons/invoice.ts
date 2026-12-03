import type { IconDef } from '../types.ts';

export const invoice: IconDef = {
  name: 'invoice',
  category: 'finance',
  tags: ['bill', 'document', 'payment', 'due'],
  motion: 'write',
  shapes: [
    '*M6 3.5h9l3.5 3.5V20.5H6z',
    'M15 3.5V7h3.5',
    '!~M9 11h6',
    '!~M9 14.5h6',
    '!~M9 18h3',
  ],
};
