import type { IconDef } from '../types.ts';

export const gitBranchPlus: IconDef = {
  name: 'git-branch-plus',
  category: 'dev',
  tags: ['git', 'new branch', 'create', 'fork'],
  motion: 'pop',
  shapes: [
    '*o6 5.5 2',
    '*o6 18.5 2',
    '*o16 6 2',
    'M6 7.5v9',
    'M16 8c0 4-4 4.5-9 9',
    '!~M18.5 14v6',
    '!~M15.5 17h6',
  ],
};
