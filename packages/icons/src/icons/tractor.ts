import type { IconDef } from '../types.ts';

export const tractor: IconDef = {
  name: 'tractor',
  category: 'transport',
  tags: ['farm', 'agriculture', 'field'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '*M10 12.5V6.5h5l1.5 4H20a1 1 0 0 1 1 1V15',
    'M8.5 6.5h8',
    '*~o7.5 16 4.5',
    '!#o7.5 16 1.3',
    '*~o18 17.5 3',
    'M12 16.5h3',
  ],
};
