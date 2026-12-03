import type { IconDef } from '../types.ts';

export const surface: IconDef = {
  name: 'surface',
  category: 'realestate',
  tags: ['area', 'square metres', 'size', 'measure'],
  motion: 'pulse',
  shapes: [
    '*r4 4 16 16 1.5',
    '!~M8.5 15.5l7-7',
    '!~M12 8.5h3.5V12',
    '!~M12 15.5H8.5V12',
  ],
};
