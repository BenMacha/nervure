import type { IconDef } from '../types.ts';

export const tire: IconDef = {
  name: 'tire',
  category: 'traffic',
  tags: ['wheel', 'tyre', 'car', 'garage'],
  motion: 'spin',
  shapes: [
    'o12 12 8.5',
    '*o12 12 4.5',
    '~M12 7.5v3',
    '~M12 13.5v3',
    '~M7.5 12h3',
    '~M13.5 12h3',
  ],
};
