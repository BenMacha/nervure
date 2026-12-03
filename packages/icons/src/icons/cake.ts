import type { IconDef } from '../types.ts';

export const cake: IconDef = {
  name: 'cake',
  category: 'food',
  tags: ['birthday', 'party', 'dessert'],
  motion: 'flicker',
  shapes: [
    '*r4 12 16 8.5 1.5',
    '!M4 15.5c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0',
    'M8 12V9',
    'M12 12V9',
    'M16 12V9',
    '!^M8 6.8c-.7-.6-.7-1.6 0-2.8.7 1.2.7 2.2 0 2.8z',
    '!^M12 6.8c-.7-.6-.7-1.6 0-2.8.7 1.2.7 2.2 0 2.8z',
    '!^M16 6.8c-.7-.6-.7-1.6 0-2.8.7 1.2.7 2.2 0 2.8z',
  ],
};
