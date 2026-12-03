import type { IconDef } from '../types.ts';

export const blueprint: IconDef = {
  name: 'blueprint',
  category: 'realestate',
  tags: ['blueprint', 'plan', 'architecture', 'layout'],
  motion: 'write',
  shapes: [
    '*r3 4 18 16 1.5',
    'M3 10h7v10',
    'M10 14h5',
    'M15 14v6',
    '!~M14 4v6h7',
  ],
};
