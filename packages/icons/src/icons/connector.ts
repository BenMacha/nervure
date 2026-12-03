import type { IconDef } from '../types.ts';

export const connector: IconDef = {
  name: 'connector',
  category: 'flow',
  tags: ['plug', 'integration', 'link', 'connect'],
  motion: 'pulse',
  shapes: [
    'M3 12h5',
    'M16 12h5',
    '*r8 8 3 8 1',
    '*r13 8 3 8 1',
    '!~M11 10h2',
    '!~M11 14h2',
  ],
};
