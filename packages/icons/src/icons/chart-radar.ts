import type { IconDef } from '../types.ts';

export const chartRadar: IconDef = {
  name: 'chart-radar',
  category: 'charts',
  tags: ['radar', 'spider', 'chart', 'compare'],
  motion: 'grow',
  shapes: [
    '%M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z',
    '%M12 7.5l3.9 2.25v4.5L12 16.5l-3.9-2.25v-4.5z',
    '*!~M12 5.5l5.5 4-1.5 6-5 1-3.5-3.5 1-5z',
  ],
};
