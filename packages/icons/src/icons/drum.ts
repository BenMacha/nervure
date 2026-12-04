import type { IconDef } from '../types.ts';

export const drum: IconDef = {
  name: 'drum',
  category: 'events',
  tags: ['percussion', 'music', 'band'],
  motion: 'shake',
  shapes: [
    '*M4.5 9v7c0 1.9 3.4 3.5 7.5 3.5s7.5-1.6 7.5-3.5V9',
    'e12 9 7.5 3',
    '!~M3.5 3.5l6 4.5',
    '!~M20.5 3.5l-6 4.5',
  ],
};
