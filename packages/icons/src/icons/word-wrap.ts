import type { IconDef } from '../types.ts';

export const wordWrap: IconDef = {
  name: 'word-wrap',
  category: 'text',
  tags: ['wrap', 'line break', 'text', 'format'],
  motion: 'write',
  shapes: [
    'M4 6h16',
    '~M4 12h13a3 3 0 0 1 0 6h-4',
    '!~M15 16l-2 2 2 2',
    'M4 18h5',
  ],
};
