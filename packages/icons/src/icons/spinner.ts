import type { IconDef } from '../types.ts';

export const spinner: IconDef = {
  name: 'spinner',
  category: 'status',
  tags: ['loading', 'progress', 'wait'],
  motion: 'spin',
  shapes: [
    '~M12 7.5L12 3',
    '~M15.18 8.82L18.36 5.64',
    '~M16.5 12L21 12',
    '~M15.18 15.18L18.36 18.36',
    '~%M12 16.5L12 21',
    '~%M8.82 15.18L5.64 18.36',
    '~%M7.5 12L3 12',
    '~%M8.82 8.82L5.64 5.64',
  ],
};
