import type { IconDef } from '../types.ts';

export const stockDown: IconDef = {
  name: 'stock-down',
  category: 'finance',
  tags: ['market', 'loss', 'fall', 'bear'],
  motion: 'write',
  shapes: [
    'M3.5 20.5h17',
    '!~M4 7l5 5 3.5-3.5 7 7',
    '!~M15 15.5h4.5V11',
  ],
  colors: ['#2b8a3e', '#e03131', '#ffc9c9', '#1971c2'],
};
