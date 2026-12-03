import type { IconDef } from '../types.ts';

export const turnRight: IconDef = {
  name: 'turn-right',
  category: 'traffic',
  tags: ['right', 'direction', 'road', 'detour'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    'M6 20.5V12a4 4 0 0 1 4-4h8.5',
    '!~M15 4.5L18.5 8 15 11.5',
  ],
};
