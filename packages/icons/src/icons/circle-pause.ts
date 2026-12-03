import type { IconDef } from '../types.ts';

export const circlePause: IconDef = {
  name: 'circle-pause',
  category: 'status',
  tags: ['paused', 'on hold', 'pause'],
  motion: 'pulse',
  shapes: [
    '*o12 12 9',
    '!~M10 9v6',
    '!~M14 9v6',
  ],
};
