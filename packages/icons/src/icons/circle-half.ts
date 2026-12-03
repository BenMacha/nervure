import type { IconDef } from '../types.ts';

export const circleHalf: IconDef = {
  name: 'circle-half',
  category: 'status',
  tags: ['half', 'progress', 'contrast', 'partial'],
  motion: 'fill',
  shapes: [
    '*o12 12 8.5',
    '!#~M12 3.5a8.5 8.5 0 0 1 0 17z',
  ],
};
