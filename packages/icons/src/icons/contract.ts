import type { IconDef } from '../types.ts';

export const contract: IconDef = {
  name: 'contract',
  category: 'business',
  tags: ['agreement', 'signature', 'deal', 'document'],
  motion: 'write',
  shapes: [
    '*M14 3.5H6.5A1.5 1.5 0 0 0 5 5v14.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8.5z',
    'M14 3.5v5h5',
    'M8.5 9h3',
    'M8.5 12.5h7',
    '!~M8.5 17.5c1-1.5 1.8-1.6 2 0s1.2 1.4 2.2-.3c.5-.8 1.3-.9 1.8 0h1.5',
  ],
};
