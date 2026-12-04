import type { IconDef } from '../types.ts';

export const onCall: IconDef = {
  name: 'on-call',
  category: 'infra',
  tags: ['duty', 'pager', 'support'],
  motion: 'pulse',
  shapes: [
    '*M5.5 4H9l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5v3.5a1.5 1.5 0 0 1-1.5 1.5C10.5 20 4 13.5 4 5.5A1.5 1.5 0 0 1 5.5 4z',
    '!^M14.5 4a5.5 5.5 0 0 1 5.5 5.5',
    '!^M14.5 7.5a2 2 0 0 1 2 2',
  ],
};
