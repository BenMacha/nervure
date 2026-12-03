import type { IconDef } from '../types.ts';

export const bed: IconDef = {
  name: 'bed',
  category: 'realestate',
  tags: ['bedroom', 'sleep', 'room', 'hotel'],
  motion: 'bounce',
  shapes: [
    'M3 19.5V5.5',
    'M3 14.5h18v5',
    '~M21 14.5V12a2 2 0 0 0-2-2h-8.5v4.5',
    '*~r5 9.5 4 3 1.2',
  ],
};
