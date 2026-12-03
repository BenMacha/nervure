import type { IconDef } from '../types.ts';

export const movingBox: IconDef = {
  name: 'moving-box',
  category: 'realestate',
  tags: ['moving', 'carton', 'relocation', 'box'],
  motion: 'pop',
  shapes: [
    '*M4 8l8-4 8 4v10l-8 4-8-4z',
    'M4 8l8 4 8-4',
    'M12 12v10',
    '!^M8 6l8 4',
  ],
};
