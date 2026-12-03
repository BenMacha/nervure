import type { IconDef } from '../types.ts';

export const gift: IconDef = {
  name: 'gift',
  category: 'commerce',
  tags: ['present', 'reward', 'offer'],
  motion: 'bounce',
  shapes: [
    '*r4 9.5 16 11 1',
    '!*r3 7 18 3.5 1',
    '!M12 7v13.5',
    '~M12 7C10 3 6.5 3.5 7.5 6 8 7 12 7 12 7z',
    '~M12 7c2-4 5.5-3.5 4.5-1-.5 1-4.5 1-4.5 1z',
  ],
};
