import type { IconDef } from '../types.ts';

export const parking: IconDef = {
  name: 'parking',
  category: 'traffic',
  tags: ['car park', 'park', 'road sign', 'car'],
  motion: 'write',
  shapes: [
    '*r4 3.5 16 17 3',
    '!~M10 17V7.5h3a2.8 2.8 0 0 1 0 5.6h-3',
  ],
  colors: ['#1c7ed6', '#1864ab', '#d0ebff', '#343a40'],
};
