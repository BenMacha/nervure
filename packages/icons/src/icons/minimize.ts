import type { IconDef } from '../types.ts';

export const minimize: IconDef = {
  name: 'minimize',
  category: 'ui',
  tags: ['minimize', 'exit fullscreen', 'shrink'],
  motion: 'pulse',
  shapes: [
    '~M9 4v5H4',
    '~M15 4v5h5',
    '~M9 20v-5H4',
    '~M15 20v-5h5',
  ],
};
