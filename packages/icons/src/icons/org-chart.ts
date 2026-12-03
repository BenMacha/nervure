import type { IconDef } from '../types.ts';

export const orgChart: IconDef = {
  name: 'org-chart',
  category: 'business',
  tags: ['organisation', 'hierarchy', 'team', 'structure'],
  motion: 'drop',
  shapes: [
    '*r9 3 6 4.5 1',
    '*r3 16.5 6 4.5 1',
    '*r15 16.5 6 4.5 1',
    '*!r9 16.5 6 4.5 1',
    'M12 7.5v9',
    'M6 16.5v-3h12v3',
  ],
};
