import type { IconDef } from '../types.ts';

export const ferry: IconDef = {
  name: 'ferry',
  category: 'transport',
  tags: ['boat', 'crossing', 'sea'],
  motion: 'float',
  shapes: [
    '*M3 14.5h18l-2 4.5H5z',
    'M6.5 14.5V10h11v4.5',
    'M9.5 10V7h5v3',
    '!M8.5 12.2h1',
    '!M11.5 12.2h1',
    '!M14.5 12.2h1',
    '~M3 21.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0',
  ],
};
