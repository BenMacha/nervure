import type { IconDef } from '../types.ts';

export const chartBoxplot: IconDef = {
  name: 'chart-boxplot',
  category: 'charts',
  tags: ['box plot', 'quartiles', 'spread'],
  motion: 'draw',
  shapes: [
    'M4 4v16h16',
    'M8.5 5v3',
    '*r6.5 8 4 7 .5',
    'M6.5 11.5h4',
    'M8.5 15v3',
    'M7 5h3',
    'M7 18h3',
    'M15.5 7v2.5',
    '*!r13.5 9.5 4 5 .5',
    '!M13.5 12h4',
    'M15.5 14.5v3',
    'M14 7h3',
    'M14 17.5h3',
  ],
};
