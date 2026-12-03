import type { IconDef } from '../types.ts';

export const cpu: IconDef = {
  name: 'cpu',
  category: 'dev',
  tags: ['processor', 'chip', 'hardware'],
  motion: 'pulse',
  shapes: [
    '*r6 6 12 12 1.5',
    '!~r9.5 9.5 5 5 .5',
    'M9.5 3v3',
    'M14.5 3v3',
    'M9.5 18v3',
    'M14.5 18v3',
    'M3 9.5h3',
    'M3 14.5h3',
    'M18 9.5h3',
    'M18 14.5h3',
  ],
};
