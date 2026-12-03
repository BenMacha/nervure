import type { IconDef } from '../types.ts';

export const clockAlert: IconDef = {
  name: 'clock-alert',
  category: 'status',
  tags: ['late', 'overdue', 'deadline', 'time'],
  motion: 'shake',
  shapes: [
    '*o11 12 8',
    '~M11 8v4l2.5 1.5',
    '!M20.5 8v4',
    '!#o20.5 15 .8',
  ],
};
