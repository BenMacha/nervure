import type { IconDef } from '../types.ts';

export const indent: IconDef = {
  name: 'indent',
  category: 'text',
  tags: ['tab', 'increase indent', 'paragraph', 'format'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    'M10 6h10',
    'M10 10h10',
    'M10 14h10',
    'M4 18h16',
    '!~M4 8l3 2-3 2',
  ],
};
