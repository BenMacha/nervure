import type { IconDef } from '../types.ts';

export const licensePlate: IconDef = {
  name: 'license-plate',
  category: 'traffic',
  tags: ['registration', 'plate', 'car', 'number'],
  motion: 'pop',
  shapes: [
    '*r2.5 7.5 19 9 1.5',
    'M5.5 7.5v9',
    '!^M8.5 12h2',
    '!^M12 12h2',
    '!^M15.5 12h3',
  ],
};
