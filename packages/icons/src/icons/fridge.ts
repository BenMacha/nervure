import type { IconDef } from '../types.ts';

export const fridge: IconDef = {
  name: 'fridge',
  category: 'workplace',
  tags: ['refrigerator', 'kitchen', 'cold', 'appliance'],
  motion: 'pop',
  shapes: [
    '*r6 2.5 12 19 2',
    'M6 9.5h12',
    '!^M9 5.5v2',
    '!^M9 12.5v3',
  ],
};
