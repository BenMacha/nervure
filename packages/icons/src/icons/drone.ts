import type { IconDef } from '../types.ts';

export const drone: IconDef = {
  name: 'drone',
  category: 'tools',
  tags: ['drone', 'aerial', 'camera', 'delivery'],
  motion: 'float',
  shapes: [
    '*~r9.5 10 5 4 1',
    '~M9.5 11L6 8',
    '~M14.5 11L18 8',
    '~M9.5 13L6 16',
    '~M14.5 13L18 16',
    '*!~e6 8 2.5 .8',
    '*!~e18 8 2.5 .8',
    '*!~e6 16 2.5 .8',
    '*!~e18 16 2.5 .8',
  ],
};
