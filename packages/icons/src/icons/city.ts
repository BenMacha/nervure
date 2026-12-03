import type { IconDef } from '../types.ts';

export const city: IconDef = {
  name: 'city',
  category: 'realestate',
  tags: ['skyline', 'towers', 'urban', 'downtown'],
  motion: 'pop',
  shapes: [
    '*M3.5 20.5v-9h5v9',
    '*M8.5 20.5V4h7v16.5',
    '*M15.5 20.5v-12h5v12',
    'M2.5 20.5h19',
    '!^M11 7.5h2',
    '!^M11 11h2',
    '!^M11 14.5h2',
  ],
};
