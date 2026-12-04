import type { IconDef } from '../types.ts';

export const chartStacked: IconDef = {
  name: 'chart-stacked',
  category: 'charts',
  tags: ['stacked bars', 'parts', 'total'],
  motion: 'grow',
  shapes: [
    'M4 4v16h16.5',
    '*^r6 11 3 9 .3',
    '!^r6 7 3 4 .3',
    '*^r11.25 8 3 12 .3',
    '!^r11.25 4.5 3 3.5 .3',
    '*^r16.5 13 3 7 .3',
    '!^r16.5 10 3 3 .3',
  ],
};
