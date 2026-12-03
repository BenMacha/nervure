import type { IconDef } from '../types.ts';

export const panelRightOpen: IconDef = {
  name: 'panel-right-open',
  category: 'ui',
  tags: ['side panel', 'open panel', 'expand'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    'r3 4 18 16 2',
    'M15 4v16',
    '!~M10.5 10l-2 2 2 2',
  ],
};
