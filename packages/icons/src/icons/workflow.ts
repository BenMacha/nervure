import type { IconDef } from '../types.ts';

export const workflow: IconDef = {
  name: 'workflow',
  category: 'flow',
  tags: ['process', 'steps', 'automation', 'diagram'],
  motion: 'write',
  shapes: [
    '*r3 3.5 6 5 1',
    '*r15 3.5 6 5 1',
    '*r9 15.5 6 5 1',
    '!~M6 8.5v3h12v-3',
    '!~M12 11.5v4',
  ],
};
