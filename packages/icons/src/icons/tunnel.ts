import type { IconDef } from '../types.ts';

export const tunnel: IconDef = {
  name: 'tunnel',
  category: 'traffic',
  tags: ['underpass', 'road', 'mountain', 'drive'],
  motion: 'pop',
  shapes: [
    '*M3 20.5V12a9 9 0 0 1 18 0v8.5',
    'M7.5 20.5V13a4.5 4.5 0 0 1 9 0v7.5',
    '!^M12 16.5V18',
    '!^M12 19.5v1',
  ],
};
