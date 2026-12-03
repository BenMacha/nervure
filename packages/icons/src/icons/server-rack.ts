import type { IconDef } from '../types.ts';

export const serverRack: IconDef = {
  name: 'server-rack',
  category: 'infra',
  tags: ['rack', 'hosting', 'hardware', 'machine'],
  motion: 'flash',
  shapes: [
    '*r5 2.5 14 19 1.5',
    'M5 8.5h14',
    'M5 14.5h14',
    '!#^o8 5.5 .9',
    '!#^o8 11.5 .9',
    '!#^o8 17.5 .9',
    'M11 5.5h5',
    'M11 11.5h5',
    'M11 17.5h5',
  ],
};
