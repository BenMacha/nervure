import type { IconDef } from '../types.ts';

export const heading: IconDef = {
  name: 'heading',
  category: 'text',
  tags: ['title', 'header', 'h1', 'text'],
  motion: 'write',
  shapes: [
    'M5.5 4.5v15',
    'M15.5 4.5v15',
    '!~M5.5 12h10',
    'M19.5 19.5V13l-1.5 1',
  ],
};
