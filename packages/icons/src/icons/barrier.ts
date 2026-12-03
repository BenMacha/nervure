import type { IconDef } from '../types.ts';

export const barrier: IconDef = {
  name: 'barrier',
  category: 'traffic',
  tags: ['roadblock', 'closed', 'works', 'detour'],
  motion: 'pop',
  shapes: [
    'M5 20.5v-9',
    'M19 20.5v-9',
    '*r3 7.5 18 4 1',
    '!^M7 7.5l-2 4',
    '!^M12 7.5l-2 4',
    '!^M17 7.5l-2 4',
  ],
};
