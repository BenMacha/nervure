import type { IconDef } from '../types.ts';

export const panelLeftOpen: IconDef = {
  name: 'panel-left-open',
  category: 'ui',
  tags: ['sidebar', 'open panel', 'expand'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    'r3 4 18 16 2',
    'M9 4v16',
    '!~M13.5 10l2 2-2 2',
  ],
};
