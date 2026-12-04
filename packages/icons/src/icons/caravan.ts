import type { IconDef } from '../types.ts';

export const caravan: IconDef = {
  name: 'caravan',
  category: 'transport',
  tags: ['camper', 'trailer', 'holiday'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '*M3 16.5V9a2.5 2.5 0 0 1 2.5-2.5h9A3.5 3.5 0 0 1 18 10v6.5z',
    'M18 16.5h3.5',
    '!r6 9.5 4 3 .5',
    'M12.5 16.5v-7H15',
    '!~o9 17.5 2',
  ],
};
