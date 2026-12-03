import type { IconDef } from '../types.ts';

export const uTurn: IconDef = {
  name: 'u-turn',
  category: 'traffic',
  tags: ['return', 'back', 'direction', 'road'],
  motion: 'nudge',
  dir: 'd',
  shapes: [
    'M7 20.5V9a4.5 4.5 0 0 1 9 0v6',
    '!~M12.5 12.5l3.5 3.5 3.5-3.5',
  ],
};
