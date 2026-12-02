import type { IconDef } from '../types.ts';

export const trash: IconDef = {
  name: 'trash',
  category: 'ui',
  tags: ['delete', 'remove', 'bin'],
  motion: 'lid',
  origin: '4 6.5',
  shapes: [
    '~M4 6.5h16',
    '~M9.5 6.5v-2h5v2',
    '*M6 6.5l1 13a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5l1-13',
    'M10 10.5v6',
    'M14 10.5v6',
  ],
};
