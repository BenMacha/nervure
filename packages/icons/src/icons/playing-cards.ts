import type { IconDef } from '../types.ts';

export const playingCards: IconDef = {
  name: 'playing-cards',
  category: 'sport',
  tags: ['cards', 'poker', 'game', 'casino'],
  motion: 'flip',
  shapes: [
    'r4 5.5 10 14 1.5',
    '*~r10 4.5 10 14 1.5',
    '!~M15 9l2 2.5-2 2.5-2-2.5z',
  ],
};
