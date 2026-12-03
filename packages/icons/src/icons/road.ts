import type { IconDef } from '../types.ts';

export const road: IconDef = {
  name: 'road',
  category: 'traffic',
  tags: ['street', 'lane', 'highway', 'drive'],
  motion: 'pop',
  shapes: [
    'M8 3.5L4 20.5',
    'M16 3.5l4 17',
    '!^M12 4.5V7',
    '!^M12 10.5v3',
    '!^M12 17v3',
  ],
};
