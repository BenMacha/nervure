import type { IconDef } from '../types.ts';

export const join: IconDef = {
  name: 'join',
  category: 'flow',
  tags: ['merge', 'combine', 'gather', 'route'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '~M3.5 6H10l4 6',
    '~M3.5 18H10l4-6',
    'M14 12h6.5',
    '!~M18 10l2.5 2-2.5 2',
  ],
};
