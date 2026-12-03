import type { IconDef } from '../types.ts';

export const moveOut: IconDef = {
  name: 'move-out',
  category: 'realestate',
  tags: ['moving', 'leave', 'relocation', 'exit'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '*M3 11L10 5l7 6',
    'M5 9.5V20h10',
    '!~M14 15h7',
    '!~M18.5 12.5L21 15l-2.5 2.5',
  ],
};
