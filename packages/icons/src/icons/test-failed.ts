import type { IconDef } from '../types.ts';

export const testFailed: IconDef = {
  name: 'test-failed',
  category: 'dev',
  tags: ['failing test', 'red build', 'bug'],
  motion: 'shake',
  shapes: [
    '*M10 3.5v5L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18L14 8.5v-5z',
    'M8.5 3.5h7',
    '!~M10 13.5l4 4',
    '!~M14 13.5l-4 4',
  ],
};
