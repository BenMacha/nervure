import type { IconDef } from '../types.ts';

export const mailOpen: IconDef = {
  name: 'mail-open',
  category: 'communication',
  tags: ['read', 'email', 'envelope', 'opened'],
  motion: 'lid',
  shapes: [
    '*M3.5 10l8.5-6 8.5 6v9.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z',
    '!~M3.5 10l8.5 6 8.5-6',
  ],
};
