import type { IconDef } from '../types.ts';

export const forklift: IconDef = {
  name: 'forklift',
  category: 'business',
  tags: ['forklift', 'warehouse', 'logistics', 'lifting'],
  motion: 'rise',
  shapes: [
    '*r3 10 9 7 1',
    'M12 4v15',
    'M12 19h8',
    '#o5.5 19 1.5',
    '#o10 19 1.5',
    '!~M12 13h6',
  ],
};
