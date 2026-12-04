import type { IconDef } from '../types.ts';

export const failover: IconDef = {
  name: 'failover',
  category: 'infra',
  tags: ['redundancy', 'switchover', 'backup server'],
  motion: 'nudge',
  dir: 'd',
  shapes: [
    '*r3 5 7.5 5.5 1',
    '*r13.5 13.5 7.5 5.5 1',
    '#o5.3 7.75 .7',
    '#o15.8 16.25 .7',
    '!~M12.5 7.75h3a2 2 0 0 1 2 2V11',
    '!~M15.3 9.3l2.2 2.2 2.2-2.2',
  ],
};
