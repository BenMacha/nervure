import type { IconDef } from '../types.ts';

export const move: IconDef = {
  name: 'move',
  category: 'ui',
  tags: ['drag', 'pan', 'arrows', 'position'],
  motion: 'pulse',
  shapes: [
    'M12 3v18',
    'M3 12h18',
    '!~M9 5.5l3-3 3 3',
    '!~M9 18.5l3 3 3-3',
    '!~M5.5 9l-3 3 3 3',
    '!~M18.5 9l3 3-3 3',
  ],
};
