import type { IconDef } from '../types.ts';

export const gitFork: IconDef = {
  name: 'git-fork',
  category: 'dev',
  tags: ['git', 'fork', 'branch', 'copy'],
  motion: 'pop',
  shapes: [
    '*o6 5 2',
    '*o18 5 2',
    '*!o12 19 2',
    'M6 7v1.5a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7',
    'M12 11.5V17',
  ],
};
