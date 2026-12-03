import type { IconDef } from '../types.ts';

export const serverCheck: IconDef = {
  name: 'server-check',
  category: 'infra',
  tags: ['server', 'healthy', 'online', 'up'],
  motion: 'write',
  shapes: [
    '*r3 4 12 7 1.5',
    '*r3 13 12 7 1.5',
    '#o6.5 7.5 .9',
    '#o6.5 16.5 .9',
    'M9.5 7.5h3',
    'M9.5 16.5h3',
    '!~M15.5 17.5l2 2 4-4.5',
  ],
};
