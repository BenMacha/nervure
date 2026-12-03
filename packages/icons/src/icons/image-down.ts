import type { IconDef } from '../types.ts';

export const imageDown: IconDef = {
  name: 'image-down',
  category: 'media',
  tags: ['download image', 'export picture'],
  motion: 'drop',
  shapes: [
    '*r3.5 3.5 13 11 1.5',
    '!#^o7.5 7 1.2',
    'M4 13l3.5-3.5 3 3 1.5-1.5 2.5 2.5',
    '!~M18.5 13v7',
    '!~M16 17.5l2.5 2.5 2.5-2.5',
  ],
};
