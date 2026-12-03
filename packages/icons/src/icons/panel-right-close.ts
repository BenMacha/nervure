import type { IconDef } from '../types.ts';

export const panelRightClose: IconDef = {
  name: 'panel-right-close',
  category: 'ui',
  tags: ['side panel', 'close panel', 'collapse'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    'r3 4 18 16 2',
    'M15 4v16',
    '!~M8.5 10l2 2-2 2',
  ],
};
