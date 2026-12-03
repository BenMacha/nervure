import type { IconDef } from '../types.ts';

export const console: IconDef = {
  name: 'console',
  category: 'infra',
  tags: ['console', 'shell', 'window', 'cli'],
  motion: 'flash',
  shapes: [
    '*r3 4 18 16 2',
    'M3 8h18',
    '#o5.5 6 .6',
    '#o7.5 6 .6',
    '#o9.5 6 .6',
    '!M7 12l2.5 2-2.5 2',
    '~M11.5 16h4',
  ],
};
