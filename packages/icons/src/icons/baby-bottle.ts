import type { IconDef } from '../types.ts';

export const babyBottle: IconDef = {
  name: 'baby-bottle',
  category: 'health',
  tags: ['baby', 'milk', 'feeding', 'newborn'],
  motion: 'pop',
  shapes: [
    '*M8.5 9.5h7v9.5a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2z',
    'M9.5 9.5V8a2.5 2.5 0 0 1 5 0v1.5',
    'M11 4h2',
    '!^M8.5 13h3',
    '!^M8.5 16h3',
  ],
};
