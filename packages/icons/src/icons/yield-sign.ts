import type { IconDef } from '../types.ts';

export const yieldSign: IconDef = {
  name: 'yield-sign',
  category: 'traffic',
  tags: ['give way', 'road sign', 'priority', 'traffic'],
  motion: 'pulse',
  shapes: [
    '*M3.5 5h17L12 20z',
    '!~M9 8.5h6',
  ],
  colors: ['#c92a2a', '#343a40', '#fff3bf', '#343a40'],
};
