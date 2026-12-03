import type { IconDef } from '../types.ts';

export const alignLeft: IconDef = {
  name: 'align-left',
  category: 'text',
  tags: ['paragraph', 'alignment', 'left', 'text'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    'M4 6h16',
    '~M4 10h10',
    'M4 14h16',
    '~M4 18h10',
  ],
};
