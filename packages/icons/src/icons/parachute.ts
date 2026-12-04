import type { IconDef } from '../types.ts';

export const parachute: IconDef = {
  name: 'parachute',
  category: 'transport',
  tags: ['skydiving', 'drop', 'air'],
  motion: 'float',
  shapes: [
    '*~M3.5 11a8.5 8.5 0 0 1 17 0c-1.4-1-2.8-1-4.25 0-1.4-1-2.8-1-4.25 0-1.4-1-2.8-1-4.25 0-1.45-1-2.85-1-4.25 0z',
    '~M3.5 11l7 7.5',
    '~M20.5 11l-7 7.5',
    '~M12 11v7.5',
    '!~r10.5 18.5 3 3 .5',
  ],
};
