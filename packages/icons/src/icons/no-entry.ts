import type { IconDef } from '../types.ts';

export const noEntry: IconDef = {
  name: 'no-entry',
  category: 'traffic',
  tags: ['forbidden', 'road sign', 'closed', 'traffic'],
  motion: 'pulse',
  shapes: [
    '*o12 12 8.5',
    '!~M7.5 12h9',
  ],
  colors: ['#c92a2a', '#ffffff', '#ffc9c9', '#343a40'],
};
