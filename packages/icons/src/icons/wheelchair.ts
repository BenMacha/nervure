import type { IconDef } from '../types.ts';

export const wheelchair: IconDef = {
  name: 'wheelchair',
  category: 'health',
  tags: ['accessible', 'disability', 'mobility', 'access'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '~o8.5 4.5 1.8',
    '~M8.5 8v5.5h5.5l2.5 5',
    '~M8.5 10.5H13',
    '~M6 11.5a5 5 0 1 0 7 6',
  ],
};
