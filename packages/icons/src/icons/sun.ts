import type { IconDef } from '../types.ts';

export const sun: IconDef = {
  name: 'sun',
  category: 'weather',
  tags: ['day', 'bright', 'clear', 'light'],
  motion: 'spin',
  shapes: [
    '*!o12 12 4',
    '~M12 5L12 3',
    '~M16.95 7.05L18.36 5.64',
    '~M19 12L21 12',
    '~M16.95 16.95L18.36 18.36',
    '~M12 19L12 21',
    '~M7.05 16.95L5.64 18.36',
    '~M5 12L3 12',
    '~M7.05 7.05L5.64 5.64',
  ],
};
