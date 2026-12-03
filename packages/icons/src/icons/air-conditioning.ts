import type { IconDef } from '../types.ts';

export const airConditioning: IconDef = {
  name: 'air-conditioning',
  category: 'facilities',
  tags: ['cooling', 'climate', 'ac', 'fresh air'],
  motion: 'fall',
  shapes: [
    '*r2.5 5 19 8 1.5',
    'M5.5 10h13',
    '!^M7 16l-1 3',
    '!^M12 16v3.5',
    '!^M17 16l1 3',
  ],
};
