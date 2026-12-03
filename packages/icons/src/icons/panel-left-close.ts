import type { IconDef } from '../types.ts';

export const panelLeftClose: IconDef = {
  name: 'panel-left-close',
  category: 'ui',
  tags: ['sidebar', 'close panel', 'collapse'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    'r3 4 18 16 2',
    'M9 4v16',
    '!~M15.5 10l-2 2 2 2',
  ],
};
