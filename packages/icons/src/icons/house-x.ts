import type { IconDef } from '../types.ts';

export const houseX: IconDef = {
  name: 'house-x',
  category: 'realestate',
  tags: ['withdrawn', 'not available', 'off market'],
  motion: 'shake',
  shapes: [
    '*M5 10.5v8A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-8',
    'M2.5 11.5L12 4l9.5 7.5',
    '!~M9.8 12.8l4.4 4.4',
    '!~M14.2 12.8l-4.4 4.4',
  ],
};
