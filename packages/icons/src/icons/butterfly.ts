import type { IconDef } from '../types.ts';

export const butterfly: IconDef = {
  name: 'butterfly',
  category: 'nature',
  tags: ['insect', 'spring', 'garden'],
  motion: 'flip',
  shapes: [
    '*~M12 12C10 7 4 3.5 4 8.5c0 3 3 4 5 3.5-2 1-3 4.5-.5 5S12 15 12 12z',
    '*~M12 12c2-5 8-8.5 8-3.5 0 3-3 4-5 3.5 2 1 3 4.5.5 5S12 15 12 12z',
    '!M12 8v9',
  ],
  colors: ['#5f3dc4', '#f76707', '#d0bfff', '#fab005'],
};
