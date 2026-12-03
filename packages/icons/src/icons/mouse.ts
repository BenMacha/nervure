import type { IconDef } from '../types.ts';

export const mouse: IconDef = {
  name: 'mouse',
  category: 'tools',
  tags: ['mouse', 'click', 'computer', 'pointer'],
  motion: 'nudge',
  dir: 'd',
  shapes: [
    '*r6.5 3 11 18 5.5',
    'M12 3v6',
    '!~M12 6v1.5',
  ],
};
