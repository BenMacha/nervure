import type { IconDef } from '../types.ts';

export const outdent: IconDef = {
  name: 'outdent',
  category: 'text',
  tags: ['decrease indent', 'paragraph', 'format', 'tab'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    'M10 6h10',
    'M10 10h10',
    'M10 14h10',
    'M4 18h16',
    '!~M7 8l-3 2 3 2',
  ],
};
