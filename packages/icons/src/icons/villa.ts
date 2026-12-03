import type { IconDef } from '../types.ts';

export const villa: IconDef = {
  name: 'villa',
  category: 'realestate',
  tags: ['house', 'detached', 'property', 'home'],
  motion: 'drop',
  shapes: [
    '*M4.5 20.5V12l4.5-4 4.5 4v8.5',
    '*M13.5 20.5v-6.5l3.5-3 3.5 3v6.5',
    '!~M2.5 13.5L9 7.5l6 5.5',
    'M2.5 20.5h19',
    'M7.5 20.5V17h3v3.5',
  ],
};
