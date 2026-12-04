import type { IconDef } from '../types.ts';

export const chartHistogram: IconDef = {
  name: 'chart-histogram',
  category: 'charts',
  tags: ['histogram', 'distribution', 'bins'],
  motion: 'grow',
  shapes: [
    'M3.5 20h17',
    '*^r4.5 14 3 6 .3',
    '*^r7.5 9 3 11 .3',
    '*!^r10.5 5 3 15 .3',
    '*^r13.5 9.5 3 10.5 .3',
    '*^r16.5 15 3 5 .3',
  ],
};
