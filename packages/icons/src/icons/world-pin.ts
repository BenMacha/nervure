import type { IconDef } from '../types.ts';

export const worldPin: IconDef = {
  name: 'world-pin',
  category: 'places',
  tags: ['worldwide', 'international', 'location', 'global'],
  motion: 'bounce',
  shapes: [
    '*o11 12 8',
    'M3 12h16',
    'M11 4c2 2.2 3 4.9 3 8s-1 5.8-3 8',
    'M11 4c-2 2.2-3 4.9-3 8s1 5.8 3 8',
    '*!~M18.5 13s-3-2.6-3-5.2a3 3 0 0 1 6 0c0 2.6-3 5.2-3 5.2z',
  ],
};
