import type { IconDef } from '../types.ts';

export const chartCombo: IconDef = {
  name: 'chart-combo',
  category: 'charts',
  tags: ['combo chart', 'bars', 'line', 'statistics'],
  motion: 'grow',
  shapes: [
    'M4 3.5V20h16.5',
    '*^r7 13 3 4 .6',
    '*^r11.5 10 3 7 .6',
    '*^r16 12 3 5 .6',
    '!~M6.5 9.5l4.5-4 4.5 2.5 4.5-4',
  ],
};
