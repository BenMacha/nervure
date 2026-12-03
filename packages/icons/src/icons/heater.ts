import type { IconDef } from '../types.ts';

export const heater: IconDef = {
  name: 'heater',
  category: 'realestate',
  tags: ['radiator', 'heating', 'warm', 'energy'],
  motion: 'flicker',
  shapes: [
    '*r3.5 8 17 10 2',
    '^M7.5 10.5v5',
    '^M12 10.5v5',
    '^M16.5 10.5v5',
    'M6 18v2.5',
    'M18 18v2.5',
    '!~M10 2.5c1 1 1 2 0 3',
    '!~M14 2.5c1 1 1 2 0 3',
  ],
};
