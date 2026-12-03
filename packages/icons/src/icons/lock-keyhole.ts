import type { IconDef } from '../types.ts';

export const lockKeyhole: IconDef = {
  name: 'lock-keyhole',
  category: 'security',
  tags: ['lock', 'locked', 'secure', 'private'],
  motion: 'blink',
  shapes: [
    '*r5 10.5 14 10.5 2',
    'M8 10.5V7.5a4 4 0 0 1 8 0v3',
    '!#~o12 14.5 1.5',
    '!~M12 15.5v2.5',
  ],
};
