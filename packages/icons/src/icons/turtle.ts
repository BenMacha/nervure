import type { IconDef } from '../types.ts';

export const turtle: IconDef = {
  name: 'turtle',
  category: 'nature',
  tags: ['turtle', 'slow', 'animal', 'sea'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '*~M4 15a8 6 0 0 1 16 0z',
    'M3 15h18',
    '*!~o20.5 12.5 2',
    'M7 15l-1 3',
    'M17 15l1 3',
    '!M8.5 11.5l2-2.5h3l2 2.5',
  ],
};
