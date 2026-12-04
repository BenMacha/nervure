import type { IconDef } from '../types.ts';

export const draft: IconDef = {
  name: 'draft',
  category: 'status',
  tags: ['work in progress', 'unpublished', 'editing'],
  motion: 'write',
  shapes: [
    '*M6 3h7l4.5 4.5V12l-6 6v3H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z',
    'M13 3v4.5h4.5',
    '!~M14 21l.5-2.5 5-5 2 2-5 5z',
  ],
};
