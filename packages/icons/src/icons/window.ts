import type { IconDef } from '../types.ts';

export const window: IconDef = {
  name: 'window',
  category: 'realestate',
  tags: ['glass', 'light', 'pane', 'home'],
  motion: 'flash',
  shapes: [
    '*r5 4 14 16 1.5',
    'M12 4v16',
    'M5 12h14',
    '!~M7.5 6.5l2 2',
  ],
};
