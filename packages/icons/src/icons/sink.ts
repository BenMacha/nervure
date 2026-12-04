import type { IconDef } from '../types.ts';

export const sink: IconDef = {
  name: 'sink',
  category: 'facilities',
  tags: ['basin', 'tap', 'kitchen'],
  motion: 'fall',
  shapes: [
    '*M3.5 13h17v2a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4z',
    'M12 13V7.5a2.5 2.5 0 0 1 5 0V8',
    'M9.5 10h2.5',
    '!~M17 9.5v1.5',
  ],
};
