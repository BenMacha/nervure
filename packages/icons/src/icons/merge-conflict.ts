import type { IconDef } from '../types.ts';

export const mergeConflict: IconDef = {
  name: 'merge-conflict',
  category: 'dev',
  tags: ['conflict', 'git', 'diverged'],
  motion: 'shake',
  shapes: [
    'o6 5.5 2',
    'o6 18.5 2',
    'M6 7.5v9',
    'o17 5.5 2',
    'M17 7.5V9a3.5 3.5 0 0 1-3.5 3.5H6',
    '!~M15 15.5l5 5',
    '!~M20 15.5l-5 5',
  ],
};
