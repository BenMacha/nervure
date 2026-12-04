import type { IconDef } from '../types.ts';

export const chartHeatmap: IconDef = {
  name: 'chart-heatmap',
  category: 'charts',
  tags: ['heat map', 'matrix', 'density'],
  motion: 'flash',
  shapes: [
    '*r4 4 4.5 4.5 .8',
    'r9.75 4 4.5 4.5 .8',
    '!#^r15.5 4 4.5 4.5 .8',
    'r4 9.75 4.5 4.5 .8',
    '!#^r9.75 9.75 4.5 4.5 .8',
    '*r15.5 9.75 4.5 4.5 .8',
    '!#^r4 15.5 4.5 4.5 .8',
    '*r9.75 15.5 4.5 4.5 .8',
    'r15.5 15.5 4.5 4.5 .8',
  ],
};
