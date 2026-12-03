import type { IconDef } from '../types.ts';

export const pinPlus: IconDef = {
  name: 'pin-plus',
  category: 'places',
  tags: ['add place', 'new location', 'pin'],
  motion: 'bounce',
  shapes: [
    '*~M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z',
    '!~M12 7.5v5',
    '!~M9.5 10h5',
  ],
};
