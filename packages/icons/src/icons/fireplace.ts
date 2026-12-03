import type { IconDef } from '../types.ts';

export const fireplace: IconDef = {
  name: 'fireplace',
  category: 'realestate',
  tags: ['fireplace', 'chimney', 'cosy', 'heating'],
  motion: 'flicker',
  origin: '12 19',
  shapes: [
    'M2.5 7.5h19',
    '*M4 7.5h16V21H4z',
    '*!M7.5 21v-5a4.5 4.5 0 0 1 9 0v5',
    '!*~M12 15c1.3 1.5 2 2.5 2 3.5a2 2 0 0 1-4 0c0-1 .7-2 2-3.5z',
  ],
};
