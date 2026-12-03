import type { IconDef } from '../types.ts';

export const imageOff: IconDef = {
  name: 'image-off',
  category: 'media',
  tags: ['no image', 'missing picture', 'hidden'],
  motion: 'shake',
  shapes: [
    '*r3.5 4.5 17 15 2',
    '!#^o9 9.5 1.8',
    'M4 17.5l5-5 4.5 4.5 2.5-2.5 4 4',
    '!~M3 3l18 18',
  ],
};
