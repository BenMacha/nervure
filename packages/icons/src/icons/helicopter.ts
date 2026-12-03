import type { IconDef } from '../types.ts';

export const helicopter: IconDef = {
  name: 'helicopter',
  category: 'transport',
  tags: ['chopper', 'flight', 'air', 'rescue'],
  motion: 'float',
  shapes: [
    '*~M5 11h8a5 5 0 0 1 5 5v1H8a3 3 0 0 1-3-3z',
    '~M13 11V7.5',
    '!~M5 7.5h16',
    '~M18 14.5h3.5l1-3',
    'M9 17v3',
    'M15 17v3',
    'M7 20h10',
  ],
};
