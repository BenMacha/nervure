import type { IconDef } from '../types.ts';

export const humidity: IconDef = {
  name: 'humidity',
  category: 'weather',
  tags: ['moisture', 'water', 'percent', 'weather'],
  motion: 'pop',
  shapes: [
    '*M12 3.5c3 4 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.5 6-10.5z',
    '!^M9.5 17l5-5',
    '!#^o9.8 12.8 .8',
    '!#^o14.2 16.2 .8',
  ],
};
