import type { IconDef } from '../types.ts';

export const turnLeft: IconDef = {
  name: 'turn-left',
  category: 'traffic',
  tags: ['left', 'direction', 'road', 'detour'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    'M18 20.5V12a4 4 0 0 0-4-4H5.5',
    '!~M9 4.5L5.5 8 9 11.5',
  ],
};
