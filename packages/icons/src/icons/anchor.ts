import type { IconDef } from '../types.ts';

export const anchor: IconDef = {
  name: 'anchor',
  category: 'transport',
  tags: ['port', 'marina', 'boat'],
  motion: 'swing',
  origin: '12 4',
  shapes: [
    'o12 5.5 2',
    'M12 7.5v13',
    'M8.5 11h7',
    '!~M4.5 13.5a7.5 7.5 0 0 0 15 0',
    'M3 15l1.5-1.5L6 15',
    'M18 15l1.5-1.5L21 15',
  ],
};
