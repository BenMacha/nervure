import type { IconDef } from '../types.ts';

export const toilets: IconDef = {
  name: 'toilets',
  category: 'facilities',
  tags: ['wc', 'restroom', 'bathroom', 'lavatory'],
  motion: 'pop',
  shapes: [
    '^o7.5 5 1.8',
    '^o16.5 5 1.8',
    'M7.5 8.5v11',
    'M5 10h5',
    'M16.5 8.5l-2.5 7h5z',
    'M16.5 15.5v4',
    '%M12 3.5v17',
  ],
};
