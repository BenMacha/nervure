import type { IconDef } from '../types.ts';

export const messageCheck: IconDef = {
  name: 'message-check',
  category: 'communication',
  tags: ['read', 'answered', 'resolved'],
  motion: 'write',
  shapes: [
    '*M5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 4v-4A1.5 1.5 0 0 1 4 14.5v-9A1.5 1.5 0 0 1 5.5 4z',
    '!~M8.8 10l2.2 2.2 4.2-4.4',
  ],
};
