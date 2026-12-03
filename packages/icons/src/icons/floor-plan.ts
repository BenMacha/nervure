import type { IconDef } from '../types.ts';

export const floorPlan: IconDef = {
  name: 'floor-plan',
  category: 'realestate',
  tags: ['layout', 'rooms', 'plan', 'blueprint'],
  motion: 'write',
  shapes: [
    '*r3.5 3.5 17 17 1.5',
    'M3.5 12h7v8.5',
    'M10.5 3.5v5',
    'M14 12h6.5',
    '!~M10.5 15.5a3.5 3.5 0 0 1 3.5-3.5',
  ],
};
