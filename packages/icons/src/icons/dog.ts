import type { IconDef } from '../types.ts';

export const dog: IconDef = {
  name: 'dog',
  category: 'nature',
  tags: ['dog', 'pet', 'animal', 'puppy'],
  motion: 'tilt',
  shapes: [
    '*M7 7c0-1 1-2.5 5-2.5s5 1.5 5 2.5v6.5c0 3.5-2.2 6-5 6s-5-2.5-5-6z',
    '*!~M7 7.5C5 7 3.5 9 4 12.5c.3 1.5 1.5 2 2.5 1.5L7 11',
    '*!~M17 7.5c2-.5 3.5 1.5 3 5-.3 1.5-1.5 2-2.5 1.5L17 11',
    '#^o10 10.5 .9',
    '#^o14 10.5 .9',
    '#o12 14.5 1.3',
    'M12 15.8v1.2',
  ],
  colors: ['#8d5524', '#5c3d2e', '#ffd8a8', '#e8590c'],
};
