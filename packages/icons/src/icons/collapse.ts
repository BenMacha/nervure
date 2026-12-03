import type { IconDef } from '../types.ts';

export const collapse: IconDef = {
  name: 'collapse',
  category: 'ui',
  tags: ['minimise', 'shrink', 'exit fullscreen', 'reduce'],
  motion: 'pulse',
  shapes: [
    '~M4 14h6v6',
    '~M20 10h-6V4',
    '~M10 14l-6 6',
    '~M14 10l6-6',
  ],
};
