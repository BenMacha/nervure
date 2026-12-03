import type { IconDef } from '../types.ts';

export const split: IconDef = {
  name: 'split',
  category: 'flow',
  tags: ['fork', 'branch', 'divide', 'route'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    'M3.5 12h6',
    '~M9.5 12l4-6h6.5',
    '~M9.5 12l4 6h6.5',
    '!~M18 4l2 2-2 2',
    '!~M18 16l2 2-2 2',
  ],
};
