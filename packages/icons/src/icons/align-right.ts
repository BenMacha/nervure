import type { IconDef } from '../types.ts';

export const alignRight: IconDef = {
  name: 'align-right',
  category: 'text',
  tags: ['paragraph', 'alignment', 'right', 'text'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    'M4 6h16',
    '~M10 10h10',
    'M4 14h16',
    '~M10 18h10',
  ],
};
