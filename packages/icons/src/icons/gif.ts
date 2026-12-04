import type { IconDef } from '../types.ts';

export const gif: IconDef = {
  name: 'gif',
  category: 'media',
  tags: ['animation', 'animated image', 'loop'],
  motion: 'flash',
  shapes: [
    '*r2.5 5.5 19 13 2',
    '!^M9.5 10H7.5a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h2v-2',
    '!^M12.5 10v4',
    '!^M15.5 14v-4H18',
    '!^M15.5 12h2',
  ],
};
