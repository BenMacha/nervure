import type { IconDef } from '../types.ts';

export const burger: IconDef = {
  name: 'burger',
  category: 'food',
  tags: ['hamburger', 'fast food', 'meal'],
  motion: 'bounce',
  shapes: [
    '*~M4.5 10a7.5 5.5 0 0 1 15 0z',
    '!M3.5 13c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 3.5 0',
    '*M4.5 16h15v1.5a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5z',
  ],
};
