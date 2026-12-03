import type { IconDef } from '../types.ts';

export const restore: IconDef = {
  name: 'restore',
  category: 'infra',
  tags: ['restore', 'recover', 'rollback', 'undo'],
  motion: 'spin',
  shapes: [
    '*e12 9 3.5 1.3',
    'M8.5 9v5.5c0 .7 1.6 1.3 3.5 1.3s3.5-.6 3.5-1.3V9',
    '!~M19.5 12a7.5 7.5 0 1 1-2.2-5.3',
    '!~M20.4 9l-3-2.4-1.8 3.2',
  ],
};
