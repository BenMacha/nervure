import type { IconDef } from '../types.ts';

export const gitPullRequest: IconDef = {
  name: 'git-pull-request',
  category: 'dev',
  tags: ['git', 'pull request', 'review', 'merge request'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    '*o6 5.5 2',
    '*o6 18.5 2',
    '*o18 18.5 2',
    'M6 7.5v9',
    'M18 16.5V9a3 3 0 0 0-3-3h-3',
    '!~M14 4l-2.5 2 2.5 2',
  ],
};
