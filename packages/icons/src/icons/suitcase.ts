import type { IconDef } from '../types.ts';

export const suitcase: IconDef = {
  name: 'suitcase',
  category: 'transport',
  tags: ['luggage', 'travel', 'trip'],
  motion: 'bounce',
  shapes: [
    '*r4.5 7.5 15 12 2',
    'M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2',
    '!M9 7.5v12',
    '!M15 7.5v12',
  ],
};
