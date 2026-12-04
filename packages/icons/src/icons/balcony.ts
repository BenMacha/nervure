import type { IconDef } from '../types.ts';

export const balcony: IconDef = {
  name: 'balcony',
  category: 'facilities',
  tags: ['terrace', 'railing', 'outdoor'],
  motion: 'draw',
  shapes: [
    'M3.5 20.5h17',
    'M4.5 12.5h15',
    'M4.5 12.5v8',
    'M19.5 12.5v8',
    'M8.25 12.5v8',
    'M12 12.5v8',
    'M15.75 12.5v8',
    '*M7.5 12.5V5.5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v7',
    '!M12 4.5v8',
  ],
};
