import type { IconDef } from '../types.ts';

export const flood: IconDef = {
  name: 'flood',
  category: 'weather',
  tags: ['water', 'disaster', 'rising', 'house'],
  motion: 'float',
  shapes: [
    '*M6 12V7l4.5-3.5L15 7v5',
    '!~M2.5 15c2 1.3 3.5 1.3 5 0s3.5-1.3 5 0 3.5 1.3 5 0 3.5-1.3 5 0',
    '!~M2.5 19.5c2 1.3 3.5 1.3 5 0s3.5-1.3 5 0 3.5 1.3 5 0 3.5-1.3 5 0',
  ],
};
