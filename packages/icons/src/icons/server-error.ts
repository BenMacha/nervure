import type { IconDef } from '../types.ts';

export const serverError: IconDef = {
  name: 'server-error',
  category: 'infra',
  tags: ['server', 'down', 'outage', 'failure'],
  motion: 'shake',
  shapes: [
    '*r3 4 12 7 1.5',
    '*r3 13 12 7 1.5',
    '#o6.5 7.5 .9',
    '#o6.5 16.5 .9',
    'M9.5 7.5h3',
    'M9.5 16.5h3',
    '!~M16.5 15l4.5 4.5',
    '!~M21 15l-4.5 4.5',
  ],
};
