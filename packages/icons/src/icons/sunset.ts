import type { IconDef } from '../types.ts';

export const sunset: IconDef = {
  name: 'sunset',
  category: 'weather',
  tags: ['dusk', 'evening', 'sun', 'night'],
  motion: 'drop',
  shapes: [
    'M3 18.5h18',
    '*M7 18.5a5 5 0 0 1 10 0',
    '!~M12 3.5v5',
    '!~M9.5 6L12 8.5 14.5 6',
  ],
};
